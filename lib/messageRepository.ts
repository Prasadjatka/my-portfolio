import { supabase } from './supabase'
import {
    getMessagesByConversation,
    saveMessages,
    saveMessage,
    Message
} from './indexeddb'
import { deleteMediaFromBucket } from './mediaUtils'

export const messageRepository = {
    async fetchMessagesFromSupabase(convId: string): Promise<any[]> {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', convId)
            .order('created_at', { ascending: true })

        if (error) {
            console.warn('Error fetching messages from Supabase:', error.message)
            return []
        }
        return data || []
    },

    async checkAndUpdateGroupMessagesStatus(conversationId: string) {
        const { data: participants, error: pErr } = await supabase
            .from('participants')
            .select('user_id, last_delivered_at, last_read_at')
            .eq('conversation_id', conversationId);
            
        if (pErr || !participants || participants.length === 0) return;

        const { data: messages, error: mErr } = await supabase
            .from('messages')
            .select('id, sender_id, created_at, status, media_url')
            .eq('conversation_id', conversationId)
            .neq('status', 'seen');

        if (mErr || !messages || messages.length === 0) return;

        const messagesToMarkDelivered: string[] = [];
        const messagesToMarkSeen: any[] = [];

        for (const msg of messages) {
            const receivers = participants.filter((p: any) => p.user_id !== msg.sender_id);
            if (receivers.length === 0) continue;
            
            const allRead = receivers.every((r: any) => r.last_read_at && new Date(r.last_read_at) >= new Date(msg.created_at));
            const allDelivered = receivers.every((r: any) => r.last_delivered_at && new Date(r.last_delivered_at) >= new Date(msg.created_at));

            if (allRead) {
                messagesToMarkSeen.push(msg);
            } else if (allDelivered && msg.status === 'sent') {
                messagesToMarkDelivered.push(msg.id);
            }
        }

        if (messagesToMarkDelivered.length > 0) {
            await supabase.from('messages').update({ status: 'delivered' }).in('id', messagesToMarkDelivered);
        }

        if (messagesToMarkSeen.length > 0) {
            const seenIds = messagesToMarkSeen.map(m => m.id);
            await supabase.from('messages').update({ status: 'seen' }).in('id', seenIds);

            setTimeout(async () => {
                 const mediaIds = messagesToMarkSeen.filter(m => m.media_url).map(m => m.id);
                 if (mediaIds.length > 0) {
                     try {
                         await deleteMediaFromBucket(mediaIds);
                     } catch (err) { }
                 }
                 const { error: delErr } = await supabase.from('messages').delete().in('id', seenIds);
                 if (!delErr) {
                     console.log("✅ Deleted fully read group messages:", seenIds);
                 }
            }, 1500);
        }
    },


async fetchMessagesFromSupabasePaginated(
  conversationId: string,
  offset = 0,
  limit = 15,
  newestFirst = true,
  userId?: string
): Promise<Message[]> {
  let query = supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId);

  if (userId) {
    const { data: pData } = await supabase
      .from('participants')
      .select('cleared_at')
      .eq('conversation_id', conversationId)
      .eq('user_id', userId)
      .single();
      
    if (pData?.cleared_at) {
      query = query.gt('created_at', pData.cleared_at);
    }
  }

  const { data, error } = await query
    .order('created_at', { ascending: !newestFirst })
    .range(offset, offset + limit - 1);

  if (error) {
    console.warn('Supabase fetch (paginated) failed:', error.message);
    return [];
  }

  // Return in ascending order for display
  return (data || []).sort((a, b) => {
    const tA = new Date(a.created_at || 0).getTime();
    const tB = new Date(b.created_at || 0).getTime();
    
    const validA = !Number.isNaN(tA);
    const validB = !Number.isNaN(tB);
    
    if (validA && validB) {
      if (tA !== tB) return tA - tB;
    } else if (validA) {
      return -1;
    } else if (validB) {
      return 1;
    }
    
    return a.id.localeCompare(b.id);
  });
},

async fetchMessagesFromSupabaseSince(
  conversationId: string,
  sinceTimestamp: string
): Promise<any[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .gt('created_at', sinceTimestamp)
    .order('created_at', { ascending: true });

  if (error) {
    console.warn('Supabase fetch (since) failed:', error.message);
    return [];
  }
  return data || [];
},

async fetchAllMissingMessages(
  userId: string,
  sinceTimestamp: string
): Promise<any[]> {
    // This fetches all messages for any conversation the user is a participant of
    // that were created after sinceTimestamp.
    // Relies on RLS to filter to user's conversations.
    const { data, error } = await supabase
        .from('messages')
        .select('*')
        .gt('created_at', sinceTimestamp)
        .order('created_at', { ascending: true });

    if (error) {
        console.warn('Supabase fetch (all missing) failed:', error.message);
        return [];
    }
    return data || [];
},

    async markMessagesAsReadInSupabase(conversationId: string, currentUserId: string) {
        try {
            const { data, error } = await supabase
                .from('messages')
                .select('id, media_url')
                .eq('conversation_id', conversationId)
                .in('status', ['sent', 'delivered'])
                .neq('sender_id', currentUserId)

            if (!error && data && data.length > 0) {
                await supabase
                    .from('messages')
                    .update({ status: 'seen' })
                    .eq('conversation_id', conversationId)
                    .in('status', ['sent', 'delivered'])
                    .neq('sender_id', currentUserId)

                // Ephemeral deletion logic: wait for UPDATE to broadcast, then delete
                setTimeout(async () => {
                    const idsToDelete = data.map(m => m.id);
                    console.log("🔥 Triggering ephemeral batch deletion for seen messages:", idsToDelete);
                    
                    // 1. Delete media items from bucket
                    for (const m of data) {
                        if (m.media_url) {
                            try {
                                console.log(`🗑️ Deleting media for message ${m.id} from bucket...`);
                                await deleteMediaFromBucket([m.id]);
                            } catch (err) {
                                console.warn(`❌ Bucket delete failed for ${m.id}:`, err);
                            }
                        }
                    }
                    
                    // 2. Delete rows from messages table
                    const { error: delErr } = await supabase.from('messages').delete().in('id', idsToDelete);
                    if (delErr) {
                        console.error("❌ Failed to batch delete seen messages from Supabase:", delErr);
                    } else {
                    }
                }, 1500);
            }
        } catch (err) {
            console.warn('Error marking Supabase read:', err)
        }
    },

    async markMessagesAsReadInIndexedDB(conversationId: string, currentUserId: string) {
        try {
            const allMessages = await getMessagesByConversation(conversationId)
            const messagesToUpdate = allMessages.filter(
                (msg: Message) => (msg.status === 'sent' || msg.status === 'delivered') && !msg.isMine
            )

            if (messagesToUpdate.length > 0) {
                for (const msg of messagesToUpdate) {
                    msg.status = 'seen'
                    await saveMessage(msg)
                }
            }
        } catch (err) {
            console.warn('Error marking IDB read:', err)
        }
    },

    async markMessageDeliveredInSupabase(messageId: string) {
        const { error } = await supabase
            .from('messages')
            .update({ status: 'delivered' })
            .eq('id', messageId)

        if (error) {
            console.error("❌ Failed to update status to 'delivered':", error)
        }
    },

    async fetchInitialUnreadCounts(userId: string): Promise<Record<string, number>> {
        const { data, error } = await supabase
            .from('messages')
            .select('conversation_id')
            .in('status', ['sent', 'delivered'])
            .neq('sender_id', userId)

        const counts: Record<string, number> = {}
        if (!error && data) {
            data.forEach((msg: any) => {
                counts[msg.conversation_id] = (counts[msg.conversation_id] || 0) + 1
            })
        }

        // Update last_delivered_at for group chats with pending messages
        const convIds = Object.keys(counts)
        if (convIds.length > 0) {
            try {
                const { data: convs } = await supabase
                    .from('conversations')
                    .select('id, is_group')
                    .in('id', convIds)
                    .eq('is_group', true)
                
                if (convs && convs.length > 0) {
                    const groupIds = convs.map(c => c.id)
                    const now = new Date().toISOString()
                    await supabase
                        .from('participants')
                        .update({ last_delivered_at: now })
                        .in('conversation_id', groupIds)
                        .eq('user_id', userId)

                    for (const gid of groupIds) {
                        await messageRepository.checkAndUpdateGroupMessagesStatus(gid);
                    }
                }
            } catch (err) {
                console.warn('Error updating group chat delivery status:', err)
            }
        }

        return counts
    }
}
