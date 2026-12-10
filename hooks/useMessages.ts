import { useState, useEffect, useRef, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import {
    Message,
    saveMessage,
    saveMessages,
    getMessagesByConversation,
    getPendingMessages,
    updateMessageStatus,
    getMessagesByConversationPaginated,
    deleteMessage,
    getSetting
} from '../lib/indexeddb'
import { messageRepository } from '../lib/messageRepository'
import { compressImage, getMessageType, deleteMediaFromBucket } from '../lib/mediaUtils'

export function useMessages(user: any, currentChat: any) {
    const [messages, setMessages] = useState<Message[]>([])
    const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})
    const currentChatRef = useRef(currentChat)
    const userRef = useRef(user)
    const messagesRef = useRef<Message[]>([]) 
    const syncTimestampRef = useRef<string>('')
    useEffect(() => {
        if (!syncTimestampRef.current) {
            syncTimestampRef.current = new Date().toISOString()
        }
    }, []) 
    const displayNameRef = useRef<string>('')
    
    const sortAndDeduplicate = useCallback((msgs: Message[]) => {
        const unique = Array.from(new Map(msgs.map(m => [m.id, m])).values());
        return unique.sort((a, b) => {
            const tA = new Date(a.created_at || 0).getTime();
            const tB = new Date(b.created_at || 0).getTime();
            
            const validA = !Number.isNaN(tA);
            const validB = !Number.isNaN(tB);
            
            if (validA && validB) {
                if (tA !== tB) return tA - tB;
            } else if (validA) {
                return -1; // Valid dates come first
            } else if (validB) {
                return 1;
            }
            return a.id.localeCompare(b.id);
        });
    }, []);

    useEffect(() => {
        if (!user?.id) return
        supabase
            .from('profiles')
            .select('display_name, username')
            .eq('id', user.id)
            .single()
            .then(({ data }) => {
                if (data) displayNameRef.current = data.display_name || data.username || user.email?.split('@')[0] || 'Me'
            })
    }, [user?.id])

    const canSaveToIDB = async (): Promise<boolean> => {
        const val = await getSetting<boolean>('storeMessagesLocally')
        return val !== false 
    }

    const toIdbMsg = useCallback(async (raw: any, senderDisplayName?: string): Promise<Message> => {
        const mine = raw.sender_id === userRef.current?.id
        let senderName: string | undefined = undefined
        
        if (!mine) {
            let isGroup = false;
            const activeChat = currentChatRef.current;
            
            if (activeChat && activeChat.id === raw.conversation_id) {
                isGroup = activeChat.is_group;
            } else {
                const { data: convData } = await supabase
                    .from('conversations')
                    .select('is_group')
                    .eq('id', raw.conversation_id)
                    .single();
                isGroup = convData?.is_group || false;
            }

            if (isGroup) {
                if (senderDisplayName) {
                    senderName = senderDisplayName
                } else {
                    const { data } = await supabase
                        .from('profiles')
                        .select('display_name, username')
                        .eq('id', raw.sender_id)
                        .single()
                    senderName = data?.display_name || data?.username || 'Unknown'
                }
            }
        }
        const { sender_id, receiver_id, ...rest } = raw
        return { ...rest, isMine: mine, senderName }
    }, [])

    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        currentChatRef.current = currentChat
    }, [currentChat])

    useEffect(() => {
        userRef.current = user
    }, [user?.id])

    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);

    useEffect(() => {
        if (!user) return
        messageRepository.fetchInitialUnreadCounts(user.id).then(setUnreadCounts)
    }, [user?.id])

    useEffect(() => {
        if (!currentChat || !user) return;

        setMessages([]);
        setOffset(0);

        if (currentChat.isDraft) {
            setHasMore(false);
            return;
        }

        setHasMore(true);

        const loadInitialMessages = async () => {
            const cached = await getMessagesByConversationPaginated(
                currentChat.id,
                0,
                15,
                true
            );

            setMessages(sortAndDeduplicate(cached));
            setOffset(cached.length);

            // Always fetch latest from Supabase to sync timestamps (stale-while-revalidate)
            const rawMsgs =
                await messageRepository.fetchMessagesFromSupabasePaginated(
                    currentChat.id,
                    0,
                    15,
                    true,
                    user.id
                );

            const supaMessages = await Promise.all(rawMsgs.map(m => toIdbMsg(m)))
            
            // Supabase messages are placed LAST so they win deduplication and overwrite local timestamps
            setMessages((prev) => sortAndDeduplicate([...prev, ...supaMessages]));
            setOffset(Math.max(cached.length, supaMessages.length));

            if (await canSaveToIDB()) {
                await saveMessages(supaMessages);
            }

            const allMsgs = [...cached, ...supaMessages];
            if (allMsgs.length > 0) {
                const latest = allMsgs.reduce((max, m) => 
                    new Date(m.created_at) > new Date(max) ? m.created_at : max, 
                    syncTimestampRef.current
                );
                syncTimestampRef.current = latest;
            }

            if (currentChat.is_group) {
                const now = new Date().toISOString();
                await supabase
                    .from("participants")
                    .update({ last_read_at: now, last_delivered_at: now })
                    .eq("conversation_id", currentChat.id)
                    .eq("user_id", user.id);
                
                await messageRepository.checkAndUpdateGroupMessagesStatus(currentChat.id);
            } else {
                await messageRepository.markMessagesAsReadInSupabase(currentChat.id, user.id);
                await messageRepository.markMessagesAsReadInIndexedDB(currentChat.id, user.id);
            }

            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
            }, 50);
        };

        loadInitialMessages();
    }, [currentChat, user?.id]);

    const handleScroll = async () => {
        if (!messagesContainerRef.current || !hasMore || !currentChat) return;

        if (messagesContainerRef.current.scrollTop === 0) {
            const scrollHeightBefore = messagesContainerRef.current.scrollHeight;

            const olderFromIDB = await getMessagesByConversationPaginated(currentChat.id, offset, 10, true);
            if (olderFromIDB.length > 0) {
                setMessages(prev => sortAndDeduplicate([...prev, ...olderFromIDB]));
                setOffset(prev => prev + olderFromIDB.length);
            } else {
                const rawOlder = await messageRepository.fetchMessagesFromSupabasePaginated(
                    currentChat.id,
                    offset,
                    10,
                    true,
                    user.id
                );

                if (rawOlder.length > 0) {
                    const olderFromSupa = await Promise.all(rawOlder.map(m => toIdbMsg(m)))
                    setMessages(prev => sortAndDeduplicate([...prev, ...olderFromSupa]));
                    setOffset(prev => prev + olderFromSupa.length);
                    if (await canSaveToIDB()) await saveMessages(olderFromSupa);
                } else {
                    setHasMore(false);
                }
            }

            setTimeout(() => {
                if (messagesContainerRef.current) {
                    messagesContainerRef.current.scrollTop =
                        messagesContainerRef.current.scrollHeight - scrollHeightBefore;
                }
            }, 50);
        }
    };

    useEffect(() => {
        if (!user) return;

        const globalChannel = supabase
            .channel("global_messages")
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "messages",
                },
                async (payload) => {
                    const rawMsg = payload.new as any;
                    const activeChat = currentChatRef.current;

                    if (rawMsg.sender_id === userRef.current?.id) return;

                    const newMsg = await toIdbMsg(rawMsg);
                    
                    if (new Date(newMsg.created_at) > new Date(syncTimestampRef.current)) {
                        syncTimestampRef.current = newMsg.created_at;
                    }

                    if (await canSaveToIDB()) await saveMessage(newMsg).catch(() => {});

                    if (activeChat && activeChat.id === newMsg.conversation_id) {
                        setMessages((prev) => {
                            const exists = prev.some((m) => m.id === newMsg.id);
                            if (exists) return prev;
                            return sortAndDeduplicate([...prev, newMsg]);
                        });

                        if(!activeChat.is_group){
                            if (["sent", "delivered"].includes(newMsg.status || "")) {
                                await supabase
                                    .from("messages")
                                    .update({ status: "seen" })
                                    .eq("id", newMsg.id);

                                setMessages((prev) =>
                                    prev.map((m) => m.id === newMsg.id ? { ...m, status: "seen" } : m)
                                );

                                if (await canSaveToIDB()) await saveMessage({ ...newMsg, status: "seen" });

                                setTimeout(async () => {
                                    if (newMsg.media_url) {
                                        try {
                                            await deleteMediaFromBucket([newMsg.id]);
                                        } catch (err) {}
                                    }
                                    await supabase.from("messages").delete().eq("id", newMsg.id);
                                }, 1500);
                            }
                        }
                        
                        if (activeChat.is_group && !newMsg.isMine) {
                            const now = new Date().toISOString();
                            await supabase
                                .from("participants")
                                .update({ last_read_at: now, last_delivered_at: now })
                                .eq("conversation_id", activeChat.id)
                                .eq("user_id", userRef.current?.id);
                            
                            await messageRepository.checkAndUpdateGroupMessagesStatus(activeChat.id);
                        }

                    } else {
                        const { data: conv } = await supabase
                            .from("conversations")
                            .select("is_group")
                            .eq("id", newMsg.conversation_id)
                            .single();

                        if (newMsg.status === "sent" && conv && !conv.is_group) {
                            await messageRepository.markMessageDeliveredInSupabase(newMsg.id);
                        }

                        if (newMsg.status === "sent" && conv && conv.is_group) {
                            const now = new Date().toISOString();
                            await supabase
                                .from("participants")
                                .update({ last_delivered_at: now })
                                .eq("conversation_id", newMsg.conversation_id)
                                .eq("user_id", userRef.current?.id);

                            await messageRepository.checkAndUpdateGroupMessagesStatus(newMsg.conversation_id);
                        }

                        setUnreadCounts((prev) => ({
                            ...prev,
                            [newMsg.conversation_id]: (prev[newMsg.conversation_id] || 0) + 1,
                        }));
                    }
                }
            )
            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "messages",
                },
                async (payload) => {
                    const updatedRaw = payload.new as any;
                    const activeChat = currentChatRef.current;

                    if (activeChat && activeChat.id === updatedRaw.conversation_id) {
                        setMessages((prev) =>
                            prev.map((m) => m.id === updatedRaw.id ? { ...m, status: updatedRaw.status } : m)
                        );

                        if (await canSaveToIDB()) {
                            const existing = messagesRef.current.find(m => m.id === updatedRaw.id)
                            if (existing) await saveMessage({ ...existing, status: updatedRaw.status }).catch(() => {})
                        }
                    }
                }
            )
            .on(
                "postgres_changes",
                {
                    event: "DELETE",
                    schema: "public",
                    table: "messages",
                },
                async (payload) => {
                    // Ephemeral delete ignored to preserve local history
                }
            )
            .subscribe((status) => {
                if (status === "SUBSCRIBED") {
                    messageRepository.fetchAllMissingMessages(userRef.current?.id, syncTimestampRef.current).then(async (newMsgs) => {
                        if (newMsgs.length > 0) {
                            const idbMsgs = await Promise.all(newMsgs.map(m => toIdbMsg(m)));
                            if (await canSaveToIDB()) await saveMessages(idbMsgs);

                            if (currentChatRef.current) {
                                const activeChatMsgs = idbMsgs.filter(m => m.conversation_id === currentChatRef.current.id);
                                if (activeChatMsgs.length > 0) {
                                    setMessages(prev => {
                                        const existingIds = new Set(prev.map(p => p.id));
                                        const filtered = activeChatMsgs.filter(m => !existingIds.has(m.id));
                                        return sortAndDeduplicate([...prev, ...filtered]);
                                    });
                                }
                            }
                            
                            const latest = idbMsgs.reduce((max, m) => 
                                new Date(m.created_at) > new Date(max) ? m.created_at : max, 
                                syncTimestampRef.current
                            );
                            syncTimestampRef.current = latest;
                        }
                    });
                }
            });

        return () => {
            supabase.removeChannel(globalChannel);
        };
    }, [user?.id]);

    const processOutgoingQueue = useCallback(async () => {
        if (!currentChatRef.current || currentChatRef.current.isDraft || !userRef.current) return

        const pending = await getPendingMessages(currentChatRef.current.id)

        for (const msg of pending) {
            try {
                const { data, error } = await supabase
                    .from("messages")
                    .insert({
                        id: msg.id,
                        content: msg.content,
                        conversation_id: msg.conversation_id,
                        sender_id: userRef.current?.id,
                        status: "sent",
                        message_type: msg.message_type || 'text',
                        media_url: msg.media_url
                    })
                    .select('created_at')
                    .single()

                if (!error && data) {
                    await updateMessageStatus(msg.id, "sent", data.created_at)
                    setMessages(prev =>
                        sortAndDeduplicate(prev.map(m => m.id === msg.id ? { ...m, status: "sent", created_at: data.created_at } : m))
                    )
                } else {
                    await updateMessageStatus(msg.id, "failed")
                }
            } catch (err) {
                await updateMessageStatus(msg.id, "failed")
            }
        }
    }, [])

    useEffect(() => {
        if (!currentChat) return
        const interval = setInterval(() => {
            processOutgoingQueue()
        }, 2000)

        return () => clearInterval(interval)
    }, [currentChat, processOutgoingQueue])

    const sendMessage = async (messageText: string, file?: File, overrideConversationId?: string) => {
        const targetConversationId = overrideConversationId || currentChat?.id
        if (!messageText.trim() && !file) return
        if (!user || !targetConversationId) return

        const messageId = crypto.randomUUID()
        let media_url = ''
        let message_type: 'text' | 'image' | 'video' | 'audio' | 'file' = 'text'

        if (file) {
            message_type = getMessageType(file)
            const localUrl = URL.createObjectURL(file)
            const optimisticMsg: Message = {
                id: messageId,
                conversation_id: targetConversationId,
                isMine: true,
                content: messageText,
                created_at: new Date().toISOString(),
                status: "sending",
                message_type,
                media_url: localUrl
            }
            setMessages(prev => sortAndDeduplicate([...prev, optimisticMsg]))
            
            try {
                let fileToUpload = file
                if (message_type === 'image') fileToUpload = await compressImage(file)

                const fileName = `${user.id}/${Date.now()}_${file.name.replace(/\s+/g, '_')}`
                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('message-attachments')
                    .upload(fileName, fileToUpload, { cacheControl: '3600', upsert: false })

                if (uploadError) throw uploadError

                const { data: { publicUrl } } = supabase.storage
                    .from('message-attachments')
                    .getPublicUrl(fileName)
                
                media_url = publicUrl
            } catch (err) {
                setMessages(prev => prev.map(m => m.id === messageId ? { ...m, status: 'failed' } : m))
                return
            }
        }

        const msg: Message = {
            id: messageId,
            conversation_id: targetConversationId,
            isMine: true,
            content: messageText,
            created_at: new Date().toISOString(),
            status: "sending",
            message_type,
            media_url
        }

        if (!file) {
            setMessages(prev => sortAndDeduplicate([...prev, msg]))
        } else {
            setMessages(prev => prev.map(m => m.id === messageId ? msg : m))
        }

        if (await canSaveToIDB()) await saveMessage(msg)
    }

    const deleteMessagesUI = async (messageIds: string[]) => {
        if (!userRef.current) return;
        const msgsToDelete = messages.filter(m => messageIds.includes(m.id));
        const myMsgs = msgsToDelete.filter(m => m.isMine);
        const myIds = myMsgs.map(m => m.id);
        const othersIds = msgsToDelete.filter(m => !m.isMine).map(m => m.id);

        if (myIds.length > 0) {
            for (const msg of myMsgs) {
                if (msg.media_url) {
                    try {
                        await deleteMediaFromBucket(myIds);
                    } catch (err) {}
                }
            }
            await supabase.from('messages').delete().in('id', myIds);
            for (const id of myIds) await deleteMessage(id).catch(() => {});
        }

        if (othersIds.length > 0) {
            for (const id of othersIds) await deleteMessage(id).catch(() => {});
        }
        setMessages(prev => prev.filter(m => !messageIds.includes(m.id)));
    };

    return {
        messages,
        unreadCounts,
        setUnreadCounts,
        setMessages,
        sendMessage,
        deleteMessagesUI,
        handleScroll,
        messagesContainerRef,
        messagesEndRef,
        processOutgoingQueue
    }
}
