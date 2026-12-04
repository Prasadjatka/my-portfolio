'use client'
import React, { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { Message, deleteMessagesByConversation } from '@/lib/indexeddb'
import { deleteMediaFromBucket } from '@/lib/mediaUtils'
import { useMessages } from '@/hooks/useMessages'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import TasksTab from './tasksTab'
import CallsTab from './callsTab'
import PostsTab from './postsTab'
import ProfilesTab from './profilesTab'
import { LogOut, User, MessageSquare, Send, AtSign, ShieldCheck, Hash, Settings, Users, Phone, ClipboardCheck, Clapperboard, Image as ImageIcon, Smile, Trash2, Loader2, Check, AlertCircle, CheckCheck, CheckCircle, Copy, Paperclip, FileText, Film, Mic, Download, X, Video, MoreVertical } from 'lucide-react'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [conversations, setConversations] = useState<any[]>([])
  const [currentChat, setCurrentChat] = useState<any>(null)
  const {
  messages, 
  unreadCounts, 
  setUnreadCounts, 
  sendMessage, 
  deleteMessagesUI, 
  handleScroll,            // needed for container
  messagesContainerRef,    // needed for ref attachment
  messagesEndRef,
  processOutgoingQueue
} = useMessages(user, currentChat)
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [isCreatingGroup, setIsCreatingGroup] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [groupParticipants, setGroupParticipants] = useState<{ id: string; username: string; display_name?: string }[]>([])
  const [groupParticipantInput, setGroupParticipantInput] = useState('')
  const [groupModalError, setGroupModalError] = useState('')
  const [isAddingParticipant, setIsAddingParticipant] = useState(false)
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>([])
  const [selectionMode, setSelectionMode] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [filePreview, setFilePreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const conversationsRef = useRef<any[]>([]) // NEW: To access current list in realtime handlers
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
  const [confirmDeleteConv, setConfirmDeleteConv] = useState<any>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [globalCallState, setGlobalCallState] = useState('IDLE')
  const totalUnread = Object.values(unreadCounts).reduce((sum, count) => sum + (count as number), 0)
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/portfolio/projects/social-mvp')
      } else {
        setUser(user)
        fetchConversations(user.id)
      }
      setLoading(false)
    }
    checkUser()
  }, [router])















  const fetchConversations = async (userId: string) => {
    const { data, error } = await supabase
      .from('conversations')
      .select(`
      id,
      name,
      is_group,
      last_message_at,
      avatar_url,
      participants!inner (
        user_id,
        is_hidden
      )
    `)
      .eq('participants.user_id', userId) // Filter: I must be a participant
      .eq('participants.is_hidden', false) // Filter: Must not be hidden
      .order('last_message_at', { ascending: false });

    if (error) {
      console.error('Fetch Conversations Error [fetchConversations]:', {
        msg: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      return;
    }

    // Now we need a second step to get the "Other Person's" profile info
    // Because the !inner join above filtered the participant list to ONLY YOU.
    const formatted = await Promise.all(data.map(async (conv: any) => {
      // Fetch all participants for this specific conversation to find the "other" person
      const { data: allParts } = await supabase
        .from('participants')
        .select(`
        user_id,
        profiles (
          username,
          display_name,
          avatar_url
        )
      `)
        .eq('conversation_id', conv.id);

      const otherParticipant = allParts?.find((p: any) => p.user_id !== userId);

      // Postgrest might return profiles as an object or an array of one if not explicitly hinted
      const otherProfile = Array.isArray(otherParticipant?.profiles)
        ? otherParticipant.profiles[0]
        : otherParticipant?.profiles;

      return {
        ...conv,
        // For groups, use group name/avatar. For DMs, use the other participant's profile.
        display_name: conv.is_group 
          ? (conv.name || 'Unnamed Group') 
          : (otherProfile?.display_name || 'Personal Space'),
        other_username: otherProfile?.username || 'me',
        avatar_url: conv.is_group 
          ? (conv.avatar_url || null) 
          : (otherProfile?.avatar_url || null)
      };
    }));

    setConversations(formatted);

    // Fetch initial unread counts
    const { data: unreadData, error: unreadError } = await supabase
      .from('messages')
      .select('conversation_id')
      .in('status', ['sent', 'delivered'])
      .neq('sender_id', userId);
    if (!unreadError && unreadData) {
      const counts: Record<string, number> = {};
      unreadData.forEach((msg: any) => {
        counts[msg.conversation_id] = (counts[msg.conversation_id] || 0) + 1;
      });
      setUnreadCounts(counts);
    }
  }

  // Keep ref in sync
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  // Sidebar Realtime Refresh Listener
  useEffect(() => {
    if (!user) return;


    const sidebarChannel = supabase
      .channel("sidebar_refresh")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const rawMsg = payload.new as any;
          // If we receive a message for a conversation NOT in our sidebar list, refresh everything
          const exists = conversationsRef.current.some(c => c.id === rawMsg.conversation_id);
          if (!exists) {
            fetchConversations(user.id);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "participants" },
        (payload) => {
          const rawPart = payload.new as any;
          // If I am added to a new conversation, refresh
          if (rawPart.user_id === user.id) {
            fetchConversations(user.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(sidebarChannel);
    };
  }, [user?.id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if ((!newMessage.trim() && !selectedFile) || !user || !currentChat) return
    const text = newMessage
    const file = selectedFile || undefined
    setNewMessage("")
    setSelectedFile(null)
    setFilePreview(null)
    setIsSending(true)
    await sendMessage(text, file)
    setIsSending(false)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onloadend = () => setFilePreview(reader.result as string)
        reader.readAsDataURL(file)
    } else {
        setFilePreview(null)
    }
  }



  /*const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !currentChat) return;
  
    const messageText = newMessage;
    const messageId = crypto.randomUUID();
  
    setNewMessage('');
    setIsSending(true);
  
    const optimisticMessage = {
      id: messageId,
      content: messageText,
      conversation_id: currentChat.id,
      sender_id: user.id,
      created_at: new Date().toISOString()
    };
  
    setMessages(prev => [...prev, optimisticMessage]);
  
    saveMessage(optimisticMessage).catch(()=>{});
  
    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          id: messageId,
          content: messageText,
          conversation_id: currentChat.id,
          sender_id: user.id
        });
  
      if (error) {
        console.error(error);
      }
  
    } finally {
      setIsSending(false);
    }
  };/*
    /* old send msgs function - without UUID generation at frontend
    const handleSendMessage = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newMessage.trim() || !user || !currentChat) return;
  
      const messageText = newMessage; // Capture to clear state early for UX
      setNewMessage('');
      setIsSending(true);
  
      try {
        // 1. Send the actual message
        const { error: msgError } = await supabase
          .from('messages')
          .insert({
            content: messageText,
            conversation_id: currentChat.id,
            sender_id: user.id
          });
  
        if (msgError) {
          setNewMessage(messageText); // Put text back if it failed
          setStatusMsg(`FAIL: ${msgError.message}`);
          return;
        }
  
        // 2. "Fire and forget" the timestamp update
        // We don't want a failed timestamp to make the user think the message didn't send
        supabase
          .from('conversations')
          .update({ last_message_at: new Date().toISOString() })
          .eq('id', currentChat.id)
          .then(({ error: updateErr }) => {
            if (updateErr) console.warn("Timestamp update failed:", updateErr.message);
            fetchConversations(user.id); // Refresh sidebar after timestamp moves
          });
    	
      // 3. save locally - Optimistic cache (optional)  -- currently duplicating msg( one in local and one from supabase)
  saveMessage({
    id: crypto.randomUUID(),
    conversation_id: currentChat.id,
    sender_id: user.id,
    content: messageText,
    created_at: new Date().toISOString()
  }).catch(() => {}) 
  
      } catch (err: any) {
        setStatusMsg(`CRASH: ${err.message}`);
      } finally {
        setIsSending(false);
      }
    }; */

  const createNewChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetHandle = recipientEmail.trim();

    // Ensure we have a target and a logged-in user
    if (!targetHandle || !user) {
      setStatusMsg('MISSING USER INFO');
      return;
    }

    setStatusMsg('SYNCING...');

    // 1. Find the target user 
    // Changed .eq to .ilike so "User1" and "user1" both work
    const { data: targetProfile, error: searchErr } = await supabase
      .from('profiles')
      .select('id')
      .ilike('username', targetHandle)
      .maybeSingle(); // maybeSingle prevents errors if no user is found

    if (searchErr || !targetProfile) {
      console.error("Search Error:", searchErr);
      setStatusMsg('ID NOT FOUND');
      return;
    }

    // Prevent users from starting a chat with themselves
    if (targetProfile.id === user.id) {
      setStatusMsg('CANNOT CHAT WITH SELF');
      return;
    }

    // 2. Check if a Direct Message already exists
    const { data: existing, error: existErr } = await supabase
      .rpc('get_conversation_between_users', {
        user1: user.id,
        user2: targetProfile.id
      });

    if (existing && existing.length > 0) {
      setCurrentChat({ id: existing[0].id });
      setMobileView('chat');
      setStatusMsg('');
      return;
    }

    // 3. Create New Conversation
    // Added created_by: user.id to satisfy your RLS policy
    const { data: newConv, error: convErr } = await supabase
      .from('conversations')
      .insert({
        is_group: false,
        created_by: user.id
      })
      .select()
      .single();

    if (convErr) {
      console.error("Conversation Insert Error [createNewChat]:", {
        msg: convErr.message,
        details: convErr.details,
        hint: convErr.hint,
        code: convErr.code,
        userId: user.id
      });
      return setStatusMsg(`UPLINK FAIL: ${convErr.code}`);
    }

    // 4. Add both participants
    const { error: partErr } = await supabase
      .from('participants')
      .insert([
        { conversation_id: newConv.id, user_id: user.id },
        { conversation_id: newConv.id, user_id: targetProfile.id }
      ]);

    if (partErr) {
      console.error("Participant Insert Error [createNewChat]:", {
        msg: partErr.message,
        details: partErr.details,
        hint: partErr.hint,
        code: partErr.code,
        newConvId: newConv.id
      });
      return setStatusMsg(`PARTICIPANT FAIL: ${partErr.code}`);
    }

    // 5. Success! Refresh list and open chat
    await fetchConversations(user.id);
    setCurrentChat(newConv);
    setMobileView('chat');
    setStatusMsg('CONNECTED');
  };

  const [selectedTab, setSelectedTab] = useState(0) // 0: Messages, 1: Contacts, 2: Groups, 3: Settings
  const [isMobile, setIsMobile] = useState(false)
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list') // 'list': Inboxes, 'chat': Chat Room

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Auto-switch to chat view when a chat is selected on mobile
  useEffect(() => {
    if (isMobile && currentChat) {
      setMobileView('chat')
    }
  }, [currentChat, isMobile])












const handleAvatarClick = (isGroup: boolean) => {
  const username = currentChat.other_username || '';

  if (!isGroup) {
    router.push(`/portfolio/projects/social-mvp/dashboard/userProfile?username=${username}`);
  }
};

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/portfolio/projects/social-mvp')
  }

  const resolveAndAddParticipant = async (
    rawUsername: string,
    currentList = groupParticipants
  ): Promise<{ id: string; username: string; display_name?: string }[] | null> => {
    const cleaned = rawUsername.trim().replace(/^@/, '');
    if (!cleaned) return currentList;

    if (!user) {
      setGroupModalError('User not authenticated');
      return null;
    }

    setIsAddingParticipant(true);
    setGroupModalError('');

    try {
      const { data: targetProfile, error } = await supabase
        .from('profiles')
        .select('id, username, display_name')
        .ilike('username', cleaned)
        .maybeSingle();

      if (error || !targetProfile) {
        setGroupModalError(`User "${cleaned}" not found`);
        return null;
      }

      if (targetProfile.id === user.id) {
        setGroupModalError('You are already included in the group');
        return null;
      }

      if (currentList.some((p) => p.id === targetProfile.id)) {
        setGroupModalError(`"${targetProfile.username}" is already added`);
        return null;
      }

      const nextList = [
        ...currentList,
        {
          id: targetProfile.id,
          username: targetProfile.username,
          display_name: targetProfile.display_name || undefined,
        },
      ];
      setGroupParticipants(nextList);
      setGroupParticipantInput('');
      return nextList;
    } finally {
      setIsAddingParticipant(false);
    }
  };

  const createNewGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setGroupModalError('');

    if (!groupName.trim()) {
      setGroupModalError('Group name is required');
      setStatusMsg('GROUP NAME IS REQUIRED');
      return;
    }

    if (!user) {
      setGroupModalError('User not authenticated');
      setStatusMsg('USER NOT AUTHENTICATED');
      return;
    }

    let finalParticipants = groupParticipants;
    if (groupParticipantInput.trim()) {
      const resolved = await resolveAndAddParticipant(groupParticipantInput, groupParticipants);
      if (!resolved) return;
      finalParticipants = resolved;
    }

    if (finalParticipants.length === 0) {
      setGroupModalError('Please add at least one participant username');
      setStatusMsg('PLEASE ADD AT LEAST ONE PARTICIPANT');
      return;
    }

    setStatusMsg('CREATING GROUP...');

    const { data: convId, error } = await supabase.rpc('create_group_conversation', {
      p_name: groupName.trim(),
      p_participant_ids: finalParticipants.map((p) => p.id)
    });

    if (error) {
      console.error("Group creation error:", error);
      setGroupModalError(error.message || 'Failed to create group');
      setStatusMsg(`FAIL: ${error.message}`);
      return;
    }

    setIsCreatingGroup(false);
    setGroupName('');
    setGroupParticipants([]);
    setGroupParticipantInput('');
    setGroupModalError('');
    await fetchConversations(user.id);
    setCurrentChat({ id: convId, name: groupName.trim(), display_name: groupName.trim(), is_group: true });
    setMobileView('chat');
    setStatusMsg('GROUP CREATED');
  };

  const toggleMessageSelection = (msgId: string) => {
    if (!selectionMode) {
      setSelectionMode(true);
      setSelectedMessageIds([msgId]);
      return;
    }
    setSelectedMessageIds(prev =>
      prev.includes(msgId) ? prev.filter(id => id !== msgId) : [...prev, msgId]
    );
  };

  const handleCopySelected = async () => {
    const selectedTexts = messages
      .filter(m => selectedMessageIds.includes(m.id))
      .map(m => m.content)
      .join('\n');
    await navigator.clipboard.writeText(selectedTexts);
    setSelectionMode(false);
    setSelectedMessageIds([]);
    setStatusMsg('COPIED');
  };

  const handleDeleteSelected = async () => {
    if (!confirm('DELETE SELECTED MESSAGES?')) return;
    await deleteMessagesUI(selectedMessageIds);
    setSelectionMode(false);
    setSelectedMessageIds([]);
    setStatusMsg('DELETED');
  };

  const deleteConversationLocal = async (convId: string) => {
    await deleteMessagesByConversation(convId);
    setConfirmDeleteConv(null);
    setStatusMsg('LOCAL DATA CLEARED');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const deleteConversationFull = async (convId: string) => {
    setIsDeleting(true);
    try {
      // 1. Hide participant entry in Supabase 
      // This hides the conversation for the current user but keeps it for others
      const { error } = await supabase
        .from('participants')
        .update({ is_hidden: true, cleared_at: new Date().toISOString() })
        .eq('conversation_id', convId)
        .eq('user_id', user.id);
      
      if (error) throw error;

      // 2. Clear IndexedDB Cache for this conversation
      await deleteMessagesByConversation(convId);

      // 3. Update UI state
      setConversations(prev => prev.filter(c => c.id !== convId));
      if (currentChat?.id === convId) {
        setCurrentChat(null);
        setMobileView('list');
      }
      setConfirmDeleteConv(null);
      setStatusMsg('CONVERSATION DELETED');
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err: any) {
      console.error("Delete Error:", err);
      setStatusMsg(`DELETE FAIL: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        height: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#000000'
      }}>
        <div style={{
          height: '40px',
          width: '40px',
          border: '4px solid #3B82F6',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  const renderContent = () => {
    if (selectedTab === 4) {
      return (
        <ProfilesTab
          onSignOut={handleSignOut}
          isMobile={isMobile}
          user={user}
        />
      )
    }
    if (selectedTab === 3) {
      return <PostsTab
        isMobile={isMobile}
        user={user}
      />
    }
    if (selectedTab === 1) {
      return <TasksTab
        isMobile={isMobile}
        userId={user?.id}
      />
    }
    if (selectedTab !== 0) {
      return (
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--bg)',
          padding: isMobile ? '2rem' : '0',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Subtle Grid Background Effect */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(#1E293B 1px, transparent 1px), linear-gradient(90deg, #1E293B 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
            opacity: 0.05,
            pointerEvents: 'none'
          }}></div>

          <div style={{
            width: '120px',
            height: '120px',
            borderRadius: '30px',
            backgroundColor: 'rgba(59, 130, 246, 0.03)',
            border: '1px solid rgba(59, 130, 246, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '2rem',
            boxShadow: '0 0 40px rgba(59, 130, 246, 0.05)',
            position: 'relative',
            zIndex: 1
          }}>
            <ShieldCheck size={48} style={{ color: '#3B82F6', filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.3))' }} />
          </div>

          <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
            <p style={{
              fontSize: '10px',
              fontWeight: '900',
              letterSpacing: '4px',
              textTransform: 'uppercase',
              color: '#3B82F6',
              marginBottom: '1rem',
              opacity: 0.8
            }}>
              Protocol Initialize // 00{selectedTab}
            </p>
            <h2 style={{
              fontSize: '24px',
              fontWeight: '900',
              textTransform: 'uppercase',
              color: 'white',
              letterSpacing: '2px',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px'
            }}>
              {['DATA STREAM', 'IDENTITY CORE', 'CHANNEL HUB', 'SYSTEM CONFIG'][selectedTab]}
            </h2>
            <div style={{
              height: '1px',
              width: '40px',
              backgroundColor: '#3B82F6',
              margin: '1.5rem auto',
              opacity: 0.3
            }}></div>
            <p style={{
              fontSize: '9px',
              fontWeight: '900',
              textTransform: 'uppercase',
              color: '#64748B',
              letterSpacing: '1px'
            }}>
              Awaiting Secure Uplink Authorization
            </p>
          </div>
        </div>
      )
    }

    // Inboxes List View (Mobile or Desktop)
    const showInboxes = !isMobile || (isMobile && mobileView === 'list')
    // Chat Room View (Mobile or Desktop)
    const showChat = !isMobile || (isMobile && mobileView === 'chat')

    return (
      <>
        {/* Sidebar - Inboxes */}
        {showInboxes && (
          <aside style={{
            width: isMobile ? '100%' : '320px',
            borderRight: isMobile ? 'none' : '1px solid #1E293B',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: isMobile ? 'transparent' : 'var(--accent-soft)',
            height: '100%'
          }}>
            {/* Header */}
            <div style={{
              padding: '1.5rem',
              borderBottom: '1px solid #1E293B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <h2 style={{
                color: '#64748B',
                fontSize: '12px',
                fontWeight: '900',
                textTransform: 'uppercase',
                letterSpacing: '0.2em'
              }}>
                Inboxes
              </h2>
            </div>

            {/* Search/Create Chat */}
            <div style={{ padding: '1rem', borderBottom: '1px solid #1E293B' }}>
              <form onSubmit={createNewChat} style={{ display: 'flex', position: 'relative' }}>
                <input
                  placeholder="SEARCH EMAIL..."
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg)',
                    border: '1px solid #1E293B',
                    borderRadius: '12px',
                    padding: '0.75rem 1rem 0.75rem 1rem',
                    fontSize: '10px',
                    fontWeight: '700',
                    color: 'var(--text)',
                    textTransform: 'uppercase',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                />
              </form>
              {statusMsg && (
                <p style={{
                  fontSize: '9px',
                  fontWeight: '900',
                  textTransform: 'uppercase',
                  color: 'var(--accent)',
                  marginTop: '8px',
                  letterSpacing: '0.05em'
                }}>
                  {statusMsg}
                </p>
              )}
            </div>

            {/* Conversations List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ marginBottom: '1rem' }}>
                <p style={{ fontSize: '10px', fontWeight: '900', color: '#64748B', letterSpacing: '2px', textTransform: 'uppercase' }}>
                  Recent Conversations
                </p>
              </div>
              {conversations.map(conv => (
                <button
                  key={conv.id}
                  onClick={() => {
                    setCurrentChat(conv);
                    setSelectionMode(false);
                    setSelectedMessageIds([]);
                    setUnreadCounts(prev => ({ ...prev, [conv.id]: 0 }));
                  }}
                  style={{
                    width: '100%',
                    padding: '1.25rem',
                    borderRadius: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: currentChat?.id === conv.id ? 'var(--card)' : 'var(--card)',
                    border: '1px solid',
                    borderColor: currentChat?.id === conv.id ? 'var(--accent)' : '#1E293B',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}>
                    {conv.avatar_url ? (
                      <img src={conv.avatar_url} alt={conv.display_name}
  onError={(e) => {
    e.currentTarget.onerror = null // stop looping
    e.currentTarget.src = "https://cdn.vectorstock.com/i/thumbs/27/89/client-flat-icon-vector-15222789.jpg"
  }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      conv.is_group ? <Users size={20} style={{ color: 'var(--accent)' }} /> : <User size={20} style={{ color: 'var(--accent)' }} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.5, marginBottom: '2px' }}>
                      <Hash size={10} style={{ color: 'var(--accent)' }} />
                      <span style={{ fontSize: '9px', fontWeight: '900', color: '#94A3B8', textTransform: 'uppercase' }}>{conv.is_group ? 'Group' : 'Identity'}</span>
                    </div>
                    <p style={{
                      fontSize: '12px',
                      fontWeight: '700',
                      color: 'var(--text)',
                      margin: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {conv.display_name}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {unreadCounts[conv.id] > 0 && (
                      <div style={{
                        backgroundColor: 'var(--accent)',
                        color: 'white',
                        borderRadius: '12px',
                        padding: '4px 8px',
                        fontSize: '10px',
                        fontWeight: '900',
                        minWidth: '24px',
                        textAlign: 'center'
                      }}>
                        {unreadCounts[conv.id]}
                      </div>
                    )}
                    <div style={{ position: 'relative' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenu(activeMenu === conv.id ? null : conv.id);
                        }}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#64748B',
                          cursor: 'pointer',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          borderRadius: '8px',
                          transition: 'background 0.2s'
                        }}
                      >
                        <MoreVertical size={16} />
                      </button>
                      {activeMenu === conv.id && (
                        <div style={{
                          position: 'absolute',
                          right: 0,
                          top: '100%',
                          backgroundColor: '#1E293B',
                          border: '1px solid #334155',
                          borderRadius: '8px',
                          padding: '4px',
                          zIndex: 100,
                          minWidth: '120px',
                          boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)'
                        }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteConv(conv);
                              setActiveMenu(null);
                            }}
                            style={{
                              width: '100%',
                              padding: '8px 12px',
                              backgroundColor: 'transparent',
                              border: 'none',
                              color: '#EF4444',
                              fontSize: '10px',
                              fontWeight: '900',
                              textAlign: 'left',
                              cursor: 'pointer',
                              borderRadius: '4px',
                              textTransform: 'uppercase'
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
              <button
                onClick={() => setIsCreatingGroup(true)}
                style={{
                  width: '100%',
                  padding: '1rem',
                  borderRadius: '1rem',
                  border: '1px dashed #1E293B',
                  backgroundColor: 'transparent',
                  color: 'var(--accent)',
                  fontSize: '10px',
                  fontWeight: '900',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Users size={16} />
                Create New Group
              </button>
            </div>

            {/* User Profile (Desktop only or Mobile List) */}
            <div style={{ padding: '1.5rem', borderTop: '1px solid #1E293B', backgroundColor: 'rgba(0, 0, 0, 0.1)', marginBottom: isMobile ? '80px' : '0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '900',
                  color: 'white',
                  fontSize: '12px'
                }}>
                  {user?.email?.[0].toUpperCase()}
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: '10px', fontWeight: '900', color: 'white', textTransform: 'uppercase', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user?.email?.split('@')[0]}
                  </p>
                  <p style={{ fontSize: '9px', fontWeight: '900', color: '#94A3B8', textTransform: 'uppercase', margin: 0 }}>Active Session</p>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Messaging Area */}
        {showChat && (
          <main style={{
            flex: 1,
            backgroundColor: 'var(--bg)',
            display: 'flex',
            flexDirection: 'column',
            position: isMobile ? 'fixed' : 'relative',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: isMobile ? 100 : 1,
            height: '100%'
          }}>
            {currentChat ? (
              <>
                {/* Chat Header */}
                <header style={{
                  height: '80px',
                  borderBottom: '1px solid #1E293B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: isMobile ? '0 1.5rem' : '0 2rem',
                  backgroundColor: 'rgba(15, 23, 42, 0.5)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {isMobile && (
                      <button
                        onClick={() => setMobileView('list')}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--accent)',
                          cursor: 'pointer',
                          padding: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          marginRight: '-0.5rem'
                        }}
                      >
                        <ShieldCheck size={20} style={{ transform: 'rotate(90deg)' }} />
                      </button>
                    )}
                    <div
      onClick={() => handleAvatarClick(currentChat.is_group)}
	  style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '14px',
                      backgroundColor: '#0F172A',
                      border: '1px solid #1E293B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden'
                    }}>
                      {currentChat.avatar_url ? (
                        <img src={currentChat.avatar_url} alt={currentChat.display_name}
  onError={(e) => {
    e.currentTarget.onerror = null // stop looping
    e.currentTarget.src = "https://cdn.vectorstock.com/i/thumbs/27/89/client-flat-icon-vector-15222789.jpg"
  }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (                  
  <Users size={20} style={{ color: 'var(--accent)' }} />
                      )}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '12px', fontWeight: '900', color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
                        {currentChat.display_name}
                      </h3>
                      <p style={{
                        fontSize: '9px',
                        fontWeight: '900',
                        textTransform: 'uppercase',
                        color: '#4ADE80',
                        margin: '2px 0 0 0',
                        letterSpacing: '1px'
                      }}>
                        Live Connection Active
                      </p>
                    </div>
                  </div>
                  {!isMobile && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      {selectionMode ? (
                        <>
                          <button onClick={handleCopySelected} title="COPY" style={{ background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}><Copy size={20} /></button>
                          <button onClick={handleDeleteSelected} title="DELETE" style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer' }}><Trash2 size={20} /></button>
                          <button onClick={() => { setSelectionMode(false); setSelectedMessageIds([]); }} style={{ fontSize: '10px', color: '#64748B', background: 'transparent', border: 'none', cursor: 'pointer' }}>CANCEL</button>
                        </>
                      ) : (
                        <ShieldCheck size={20} style={{ color: '#1E293B' }} />
                      )}
                    </div>
                  )}
                  {isMobile && selectionMode && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <button onClick={handleCopySelected} style={{ background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}><Copy size={20} /></button>
                      <button onClick={handleDeleteSelected} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer' }}><Trash2 size={20} /></button>
                    </div>
                  )}
                </header>

                {/* Messages List */}
                <div
  ref={messagesContainerRef}
  onScroll={handleScroll}
  style={{
    flex: 1,
    overflowY: 'auto',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  }}
>
  {messages.map(msg =>{
  const isMe = msg.isMine;
  const isSelected = selectedMessageIds.includes(msg.id);

  return (
    <div
      key={msg.id}
      onClick={() => selectionMode && toggleMessageSelection(msg.id)}
      onContextMenu={(e) => {
        e.preventDefault();
        toggleMessageSelection(msg.id);
      }}
      style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', cursor: 'pointer' }}
    >
        <div style={{
          maxWidth: isMobile ? '85%' : '70%',
          padding: '1.25rem 1.5rem',
          borderRadius: '1.5rem',
          border: isSelected ? '2px solid var(--accent)' : '2px solid',
          backgroundColor: isMe ? 'var(--accent)' : '#1E293B',
          borderColor: isMe ? (isSelected ? 'white' : 'var(--accent)') : (isSelected ? 'var(--accent)' : '#1E293B'),
          color: 'white',
          position: 'relative',
          borderBottomRightRadius: isMe ? '0px' : '1.5rem',
          borderBottomLeftRadius: !isMe ? '0px' : '1.5rem',
          boxShadow: isMe ? '0 10px 15px -3px rgba(59, 130, 246, 0.2)' : 'none',
          opacity: selectionMode && !isSelected ? 0.6 : 1,
          transform: isSelected ? 'scale(1.02)' : 'scale(1)',
          transition: 'all 0.2s',
          overflow: 'hidden'
        }}>
          {currentChat.is_group && !isMe && msg.senderName && (
            <div style={{ 
              fontSize: '10px', 
              fontWeight: '900', 
              color: 'var(--accent)', 
              marginBottom: '4px',
              textTransform: 'uppercase'
            }}>
              {msg.senderName}
            </div>
          )}
          {msg.message_type === 'image' && msg.media_url && (
            <div style={{ marginBottom: '10px', borderRadius: '12px', overflow: 'hidden' }}>
              <img src={msg.media_url} alt="Media" style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }} />
            </div>
          )}
          {msg.message_type === 'video' && msg.media_url && (
            <div style={{ marginBottom: '10px', borderRadius: '12px', overflow: 'hidden' }}>
              <video src={msg.media_url} controls style={{ width: '100%', maxHeight: '300px' }} />
            </div>
          )}
          {msg.message_type === 'audio' && msg.media_url && (
            <div style={{ marginBottom: '10px' }}>
              <audio src={msg.media_url} controls style={{ width: '100%' }} />
            </div>
          )}
          {msg.message_type === 'file' && msg.media_url && (
            <div style={{ 
              marginBottom: '10px', 
              padding: '10px', 
              backgroundColor: 'rgba(0,0,0,0.1)', 
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <FileText size={24} />
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <p style={{ fontSize: '12px', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Attachment
                </p>
              </div>
              <a href={msg.media_url} target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}>
                <Download size={20} />
              </a>
            </div>
          )}

          {msg.content && (
            <p style={{ fontSize: isMobile ? '13px' : '14px', fontWeight: '500', lineHeight: '1.5', margin: 0 }}>
              {msg.content}
            </p>
          )}

          <p style={{
            fontSize: '8px',
            fontWeight: '900',
            textTransform: 'uppercase',
            opacity: 0.5,
            marginTop: '8px',
            textAlign: isMe ? 'right' : 'left'
          }}>
            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            {msg.status && isMe && (
              <>
                <span style={{ marginLeft: '8px', fontSize: '10px' }}>
                  {msg.status === "sending" && <Loader2 size={16} className="animate-spin" />}
                  {msg.status === "sent" && <Check size={16} />}
                  {msg.status === "failed" && <AlertCircle size={16} />}
                  {msg.status === "delivered" && <CheckCheck size={16} />}
                  {msg.status === "seen" && <CheckCircle size={16} />}
                </span>
                {msg.status === "failed" && (
                  <button
                    onClick={() => processOutgoingQueue()}
                    style={{ background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '18px', padding: 0, lineHeight: 1 }}
                    title="Retry Sending"
                  >
                    🔄
                  </button>
                )}
              </>
            )}
          </p>
        </div>
    </div>
  );
})}
  <div ref={messagesEndRef} />
</div>

                {/* Input Area */}
                <div style={{ padding: isMobile ? '1rem' : '1.5rem', borderTop: '1px solid #1E293B', backgroundColor: 'rgba(15, 23, 42, 0.5)', paddingBottom: isMobile ? '24%' : '0'}}>
                  {filePreview && (
                    <div style={{ marginBottom: '10px', position: 'relative', width: 'fit-content' }}>
                      <img src={filePreview} alt="Preview" style={{ maxHeight: '100px', borderRadius: '8px', border: '2px solid var(--accent)' }} />
                      <button onClick={() => { setSelectedFile(null); setFilePreview(null); }} style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#EF4444', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', fontSize: '12px' }}>×</button>
                    </div>
                  )}
                  {selectedFile && !filePreview && (
                    <div style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', width: 'fit-content' }}>
                      <FileText size={16} style={{ color: 'var(--accent)' }} />
                      <span style={{ fontSize: '10px', color: 'white' }}>{selectedFile.name}</span>
                      <button onClick={() => setSelectedFile(null)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer' }}>×</button>
                    </div>
                  )}
                  <form
  onSubmit={handleSendMessage}
  style={{ display: 'flex', gap: '10px', alignItems: 'center' }}
>
  <input
    type="file"
    ref={fileInputRef}
    hidden
    onChange={handleFileSelect}
  />

  {/* Input wrapper */}
  <div style={{ position: 'relative', flex: 1 }}>
    <input
      placeholder="Enter Message..."
      style={{
        width: '100%',
        backgroundColor: 'var(--bg)',
        border: '1px solid #1E293B',
        borderRadius: '20px',
        padding: '1rem 3.5rem 1rem 1.5rem', // 👈 extra right padding
        fontSize: '11px',
        fontWeight: '700',
        color: 'var(--text)',
        outline: 'none',
        letterSpacing: '0.05em'
      }}
      value={newMessage}
      onChange={(e) => setNewMessage(e.target.value)}
    />

    {/* Attach button inside input */}
    <button
      type="button"
      onClick={() => fileInputRef.current?.click()}
      style={{
        position: 'absolute',
        right: '8px', // 👈 small right padding
        top: '50%',
        transform: 'translateY(-50%)',
        width: '36px',
        height: '36px',
        backgroundColor: 'transparent',
        border: 'none',
        color: 'var(--text)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer'
      }}
    >
      <Paperclip size={20} />
    </button>
  </div>

  {/* Send button */}
  <button
    type="submit"
    disabled={isSending || (!newMessage.trim() && !selectedFile)}
    className="enable-btn"
  >
    <Send size={20} />
  </button>
</form>
                </div>
              </>
            ) : (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.1 }}>
                <MessageSquare size={80} style={{ color: '#94A3B8', marginBottom: '1.5rem' }} />
                <p style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.5em', textAlign: 'center', color: '#94A3B8' }}>
                  Select Identity to<br />Commence Realtime Data
                </p>
              </div>
            )}
          </main>
        )}
        {/* Group Creation Modal */}
        {isCreatingGroup && (
          <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(10px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}>
            <div style={{
              width: '100%',
              maxWidth: '400px',
              backgroundColor: '#0F172A',
              border: '1px solid #1E293B',
              borderRadius: '24px',
              padding: '2rem'
            }}>
              <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '900', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '2px' }}>New Group</h2>
              <form onSubmit={createNewGroup}>
                <input
                  placeholder="GROUP NAME"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg)',
                    border: '1px solid #1E293B',
                    borderRadius: '12px',
                    padding: '1rem',
                    fontSize: '12px',
                    fontWeight: '700',
                    color: 'white',
                    marginBottom: '1rem'
                  }}
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  required
                />
                <div style={{ marginBottom: '1.5rem' }}>
                  <p style={{ color: '#64748B', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Participants (Enter Username)</p>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      id="group-part-input"
                      placeholder="USERNAME (e.g. user@email.com)"
                      style={{
                        flex: 1,
                        backgroundColor: 'var(--bg)',
                        border: '1px solid #1E293B',
                        borderRadius: '12px',
                        padding: '1rem',
                        fontSize: '12px',
                        color: 'white'
                      }}
                      value={groupParticipantInput}
                      onChange={(e) => {
                        setGroupParticipantInput(e.target.value);
                        if (groupModalError) setGroupModalError('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          resolveAndAddParticipant(groupParticipantInput);
                        }
                      }}
                    />
                    <button
                      type="button"
                      disabled={isAddingParticipant || !groupParticipantInput.trim()}
                      onClick={() => resolveAndAddParticipant(groupParticipantInput)}
                      style={{
                        padding: '0 1rem',
                        borderRadius: '12px',
                        background: 'var(--accent)',
                        color: 'white',
                        fontWeight: '700',
                        fontSize: '11px',
                        border: 'none',
                        cursor: isAddingParticipant || !groupParticipantInput.trim() ? 'not-allowed' : 'pointer',
                        opacity: isAddingParticipant || !groupParticipantInput.trim() ? 0.6 : 1
                      }}
                    >
                      {isAddingParticipant ? '...' : 'ADD'}
                    </button>
                  </div>
                  {groupModalError && (
                    <p style={{ color: '#f87171', fontSize: '11px', marginTop: '0.5rem', fontWeight: '600' }}>
                      {groupModalError}
                    </p>
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '1rem' }}>
                    {groupParticipants.map(p => (
                      <div key={p.id} style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--accent)', borderRadius: '8px', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '11px', color: 'white' }}>{p.display_name || p.username}</span>
                        <button type="button" onClick={() => setGroupParticipants(groupParticipants.filter(item => item.id !== p.id))} style={{ color: 'var(--accent)', border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: '700' }}>×</button>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingGroup(false);
                      setGroupName('');
                      setGroupParticipants([]);
                      setGroupParticipantInput('');
                      setGroupModalError('');
                    }}
                    style={{ flex: 1, padding: '1rem', borderRadius: '12px', background: '#1E293B', color: 'white', fontWeight: '700', border: 'none', cursor: 'pointer' }}
                  >
                    CANCEL
                  </button>
                  <button type="submit" style={{ flex: 1, padding: '1rem', borderRadius: '12px', background: 'var(--accent)', color: 'white', fontWeight: '700', border: 'none', cursor: 'pointer' }}>CREATE</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {confirmDeleteConv && (
          <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(10px)',
            zIndex: 1001,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}>
            <div style={{
              width: '100%',
              maxWidth: '400px',
              backgroundColor: '#0F172A',
              border: '1px solid #1E293B',
              borderRadius: '24px',
              padding: '2rem'
            }}>
              <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '900', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '2px' }}>Delete Conversation</h2>
              <p style={{ color: '#94A3B8', fontSize: '12px', marginBottom: '2rem', lineHeight: '1.6' }}>
                {confirmDeleteConv.is_group 
                  ? "Are you sure you want to clear local data for this group? This will not affect other participants."
                  : "How would you like to delete this conversation?"}
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {!confirmDeleteConv.is_group && (
                  <button 
                    disabled={isDeleting}
                    onClick={() => deleteConversationFull(confirmDeleteConv.id)}
                    style={{ 
                      width: '100%', 
                      padding: '1rem', 
                      borderRadius: '12px', 
                      background: '#EF4444', 
                      color: 'white', 
                      fontWeight: '900', 
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      border: 'none', 
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                    Delete Full Conversation
                  </button>
                )}
                
                <button 
                  disabled={isDeleting}
                  onClick={() => deleteConversationLocal(confirmDeleteConv.id)} 
                  style={{ 
                    width: '100%', 
                    padding: '1rem', 
                    borderRadius: '12px', 
                    background: '#1E293B', 
                    color: 'white', 
                    fontWeight: '900', 
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    border: '1px solid #334155', 
                    cursor: 'pointer' 
                  }}
                >
                  Delete Local Data Only
                </button>
                
                <button 
                  disabled={isDeleting}
                  onClick={() => setConfirmDeleteConv(null)} 
                  style={{ 
                    width: '100%', 
                    padding: '1rem', 
                    borderRadius: '12px', 
                    background: 'transparent', 
                    color: '#64748B', 
                    fontWeight: '900', 
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    border: 'none', 
                    cursor: 'pointer' 
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
		<style jsx>{`
  .enable-btn {
    width: 56px;
    height: 56px;
    background: var(--accent);
    border-radius: 16px;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    cursor: pointer;
    box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.2);
    transform-origin: center center;
    transition: all 0.2s ease;
    opacity: 1;
  }

  .enable-btn:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .enable-btn:hover:not(:disabled) {
    background: var(--accent-hover);
  }

  .enable-btn:active:not(:disabled) {
    transform: scale(0.95);
    box-shadow: 0 6px 10px -2px rgba(59, 130, 246, 0.2);
  }
`}</style>
      </>
    )
  }

  return (
    <div style={{
      backgroundColor: 'var(--bg)',
      height: '100vh',
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: isMobile ? '0' : '1.5rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        width: '100%',
        height: '100%',
        maxWidth: isMobile ? 'none' : '1200px',
        maxHeight: isMobile ? 'none' : '800px',
        backgroundColor: '#0F172A',
        border: isMobile ? 'none' : '2px solid #1E293B',
        borderRadius: isMobile ? '0' : '2rem',
        boxShadow: isMobile ? 'none' : '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {/* Navigation Rail (Desktop Far Left) / Bottom Nav (Mobile) */}
        {!isMobile ? (
          <nav style={{
            width: '80px',
            backgroundColor: 'var(--card)',
            borderRight: '1px solid var(--card)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '2.5rem 0',
            gap: '2.5rem',
            zIndex: 50,
            flexShrink: 0
          }}>
            {[
              { icon: MessageSquare, id: 0, label: 'DATA' },
              { icon: ClipboardCheck, id: 1, label: 'TASKS' },
              { icon: Phone, id: 2, label: 'CALLS' },
              { icon: ImageIcon, id: 3, label: 'POSTS' },
              { icon: Smile, id: 4, label: 'PROFILE' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: selectedTab === tab.id ? 'var(--accent)' : '#64748B',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s',
                  outline: 'none',
                  width: '100%'
                }}
              >
                <div style={{ position: 'relative' }}>
                  <tab.icon size={22} style={{
                    filter: selectedTab === tab.id ? 'drop-shadow(0 0 12px rgba(59, 130, 246, 0.5))' : 'none'
                  }} />
                  {((tab.id === 0 && totalUnread > 0) || (tab.id === 2 && globalCallState === 'RINGING')) && (
                    <div style={{
                      position: 'absolute',
                      top: -2,
                      right: -2,
                      width: '8px',
                      height: '8px',
                      backgroundColor: '#EF4444',
                      borderRadius: '50%',
                      boxShadow: '0 0 4px rgba(239, 68, 68, 0.5)'
                    }} />
                  )}
                </div>
                <span style={{
                  fontSize: '8px',
                  fontWeight: '900',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  opacity: selectedTab === tab.id ? 1 : 0.5
                }}>
                  {tab.label}
                </span>
              </button>
            ))}
          </nav>
        ) : (
          <nav style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: '80px',
            backgroundColor: '#0F172A',
            borderTop: '1px solid #1E293B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            zIndex: 1000,
            padding: '0 1rem'
          }}>
            {[
              { icon: MessageSquare, id: 0, label: 'DATA' },
              { icon: ClipboardCheck, id: 1, label: 'TASKS' },
              { icon: Phone, id: 2, label: 'CALLS' },
              { icon: ImageIcon, id: 3, label: 'POSTS' },
              { icon: Smile, id: 4, label: 'PROFILE' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setSelectedTab(tab.id)
                  if (tab.id === 0) setMobileView('list')
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: selectedTab === tab.id ? 'var(--accent)' : '#64748B',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  outline: 'none'
                }}
              >
                <div style={{ position: 'relative' }}>
                  <tab.icon size={20} />
                  {((tab.id === 0 && totalUnread > 0) || (tab.id === 2 && globalCallState === 'RINGING')) && (
                    <div style={{
                      position: 'absolute',
                      top: -2,
                      right: -2,
                      width: '8px',
                      height: '8px',
                      backgroundColor: '#EF4444',
                      borderRadius: '50%',
                      boxShadow: '0 0 4px rgba(239, 68, 68, 0.5)'
                    }} />
                  )}
                </div>
                <span style={{
                  fontSize: '8px',
                  fontWeight: '900',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  {tab.label}
                </span>
              </button>
            ))}
          </nav>
        )}

        {/* Dynamic Content Panel */}
        <div style={{ flex: 1, display: 'flex', height: '100%', position: 'relative' }}>
          <div style={{ display: selectedTab === 2 ? 'flex' : 'none', flex: 1, width: '100%', height: '100%', position: 'absolute', inset: 0, zIndex: selectedTab === 2 ? 10 : 0 }}>
            <CallsTab isMobile={isMobile} user={user} onCallStateChange={setGlobalCallState} />
          </div>
          <div style={{ display: selectedTab !== 2 ? 'flex' : 'none', flex: 1, width: '100%', height: '100%', zIndex: selectedTab !== 2 ? 10 : 0 }}>
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  )
}

function Text({ children, style }: { children: React.ReactNode, style?: React.CSSProperties }) {
  return <p style={{ margin: 0, ...style }}>{children}</p>
}

