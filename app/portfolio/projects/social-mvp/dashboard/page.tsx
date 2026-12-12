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
import { LogOut, User, MessageSquare, Send, AtSign, ShieldCheck, Hash, Settings, Users, Phone, ClipboardCheck, Clapperboard, Image as ImageIcon, Smile, Trash2, Loader2, Check, AlertCircle, CheckCheck, CheckCircle, Copy, Paperclip, FileText, Film, Mic, Download, X, Video, MoreVertical, Search, Plus, ArrowLeft, Mail, Sparkles } from 'lucide-react'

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
  const [recipientPhone, setRecipientPhone] = useState('')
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
      return [];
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
        other_user_id: otherParticipant?.user_id || null,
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

    return formatted;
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

    try {
      if (currentChat.isDraft) {
        let convId: string | null = currentChat.existingConvId || null

        if (convId) {
          await supabase
            .from('participants')
            .update({ is_hidden: false })
            .eq('conversation_id', convId)
            .eq('user_id', user.id)
        } else {
          const { data: newConv, error: convErr } = await supabase
            .from('conversations')
            .insert({
              is_group: false,
              created_by: user.id
            })
            .select()
            .single()

          if (convErr || !newConv) {
            setStatusMsg(`UPLINK FAIL: ${convErr?.code || 'ERROR'}`)
            setNewMessage(text)
            return
          }

          const { error: partErr } = await supabase
            .from('participants')
            .insert([
              { conversation_id: newConv.id, user_id: user.id },
              { conversation_id: newConv.id, user_id: currentChat.targetUserId }
            ])

          if (partErr) {
            setStatusMsg(`PARTICIPANT FAIL: ${partErr.code}`)
            setNewMessage(text)
            return
          }

          convId = newConv.id
        }

        if (!convId) return

        await sendMessage(text, file, convId)
        const updatedConvs = await fetchConversations(user.id)
        const realConv = updatedConvs.find((c: any) => c.id === convId)
        setCurrentChat(
          realConv || {
            id: convId,
            is_group: false,
            other_user_id: currentChat.targetUserId,
            display_name: currentChat.display_name,
            other_username: currentChat.other_username,
            avatar_url: currentChat.avatar_url,
          }
        )
      } else {
        await sendMessage(text, file)
      }
    } finally {
      setIsSending(false)
    }
  }

  const handleStartDirectChat = async (author: {
    id: string
    display_name?: string
    username?: string
    avatar_url?: string
  }) => {
    if (!user || !author?.id || author.id === user.id) return

    setSelectionMode(false)
    setSelectedMessageIds([])
    setSelectedTab(0)
    setMobileView('chat')

    const existingVisible = conversations.find(
      (c: any) => !c.is_group && c.other_user_id === author.id
    )
    if (existingVisible) {
      setCurrentChat(existingVisible)
      setUnreadCounts(prev => ({ ...prev, [existingVisible.id]: 0 }))
      return
    }

    const { data: existing } = await supabase.rpc('get_conversation_between_users', {
      user1: user.id,
      user2: author.id
    })

    const existingConvId = existing && existing.length > 0 ? existing[0].id : null

    setCurrentChat({
      id: existingConvId ? `draft:${existingConvId}` : `draft:new:${author.id}`,
      isDraft: true,
      existingConvId,
      targetUserId: author.id,
      is_group: false,
      display_name: author.display_name || 'Unknown User',
      other_username: author.username || '',
      avatar_url: author.avatar_url || null,
    })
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
    const targetPhone = recipientPhone.trim();

    // Ensure we have a target and a logged-in user
    if (!targetPhone || !user) {
      setStatusMsg('MISSING MOBILE NUMBER');
      return;
    }

    setStatusMsg('SYNCING...');

    // 1. Find the target user by mobile number
    const { data: targetProfile, error: searchErr } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url')
      .eq('phone', targetPhone)
      .maybeSingle(); // maybeSingle prevents errors if no user is found

    if (searchErr || !targetProfile) {
      console.error("Search Error:", searchErr);
      setStatusMsg('MOBILE NUMBER NOT FOUND');
      return;
    }

    // Prevent users from starting a chat with themselves
    if (targetProfile.id === user.id) {
      setStatusMsg('CANNOT CHAT WITH SELF');
      return;
    }

    const buildFallbackConv = (convId: string, baseConv: Record<string, any> = {}) => ({
      ...baseConv,
      id: convId,
      is_group: false,
      display_name: targetProfile.display_name || 'Personal Space',
      other_username: targetProfile.username || 'me',
      avatar_url: targetProfile.avatar_url || null,
    });

    // 2. Check if a Direct Message already exists
    const { data: existing, error: existErr } = await supabase
      .rpc('get_conversation_between_users', {
        user1: user.id,
        user2: targetProfile.id
      });

    if (existing && existing.length > 0) {
      const existingConvId = existing[0].id;
      let matchedConv = conversations.find((c: any) => c.id === existingConvId);

      if (!matchedConv) {
        await supabase
          .from('participants')
          .update({ is_hidden: false })
          .eq('conversation_id', existingConvId)
          .eq('user_id', user.id);

        const updatedConvs = await fetchConversations(user.id);
        matchedConv = updatedConvs.find((c: any) => c.id === existingConvId);
      }

      setCurrentChat(matchedConv || buildFallbackConv(existingConvId));
      setSelectionMode(false);
      setSelectedMessageIds([]);
      setUnreadCounts(prev => ({ ...prev, [existingConvId]: 0 }));
      setRecipientPhone('');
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

    // 5. Success! Refresh list and open chat with full formatted conversation
    const updatedConvs = await fetchConversations(user.id);
    const formattedNewConv = updatedConvs.find((c: any) => c.id === newConv.id);
    setCurrentChat(formattedNewConv || buildFallbackConv(newConv.id, newConv));
    setSelectionMode(false);
    setSelectedMessageIds([]);
    setRecipientPhone('');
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
    router.replace('/portfolio/projects/social-mvp')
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
      <div
        role="status"
        aria-live="polite"
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          background: 'linear-gradient(135deg, #020617 0%, #0f172a 55%, #1e1b4b 100%)',
          color: '#ffffff',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '24px',
          textAlign: 'center',
        }}
      >
        <div style={{
          backgroundColor: '#3b82f6',
          width: '68px',
          height: '68px',
          borderRadius: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 14px 36px -8px rgba(59, 130, 246, 0.55)',
          marginBottom: '4px',
        }}>
          <Mail style={{ color: 'white' }} size={34} />
        </div>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 900,
          letterSpacing: '-0.025em',
          margin: 0,
          lineHeight: 1,
        }}>
          SOCIAL<span style={{ color: '#3b82f6', fontStyle: 'italic', marginLeft: '4px' }}>MVP</span>
        </h1>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#cbd5e1',
          fontSize: '12px',
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}>
          <Sparkles size={13} style={{ color: '#3b82f6' }} />
          Loading your conversations...
        </div>
        <div style={{
          width: '220px',
          height: '5px',
          borderRadius: '999px',
          backgroundColor: 'rgba(59, 130, 246, 0.2)',
          overflow: 'hidden',
          marginTop: '6px',
        }}>
          <div style={{
            width: '45%',
            height: '100%',
            borderRadius: '999px',
            background: 'linear-gradient(90deg, #3b82f6, #818cf8)',
            animation: 'smvpDashSlide 1.15s ease-in-out infinite',
          }} />
        </div>
        <style>{`@keyframes smvpDashSlide { 0% { transform: translateX(-110%); } 100% { transform: translateX(240%); } }`}</style>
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
        onStartDirectChat={handleStartDirectChat}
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
            width: isMobile ? '100%' : '340px',
            borderRight: isMobile ? 'none' : '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: isMobile ? 'var(--bg)' : 'var(--card)',
            height: '100%',
            flexShrink: 0
          }}>
            {/* Header */}
            <div style={{
              padding: '1.25rem 1.25rem 1rem',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{
                  color: 'var(--text)',
                  fontSize: '15px',
                  fontWeight: '800',
                  letterSpacing: '0.04em',
                  margin: 0
                }}>
                  Messages
                </h2>
                <span style={{
                  fontSize: '10px',
                  fontWeight: '800',
                  color: 'var(--accent)',
                  backgroundColor: 'rgba(59, 130, 246, 0.14)',
                  border: '1px solid rgba(59, 130, 246, 0.28)',
                  padding: '2px 8px',
                  borderRadius: '999px'
                }}>
                  {conversations.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatingGroup(true)}
                title="Create New Group"
                className="mvp-icon-btn"
                style={{ width: '34px', height: '34px' }}
              >
                <Plus size={18} />
              </button>
            </div>

            {/* Search/Create Chat */}
            <div style={{ padding: '0.9rem 1.1rem', borderBottom: '1px solid var(--border)' }}>
              <form onSubmit={createNewChat} className="mvp-input-shell">
                <Search size={15} style={{ color: '#64748B', flexShrink: 0 }} />
                <input
                  type="tel"
                  placeholder="Search mobile number..."
                  style={{
                    flex: 1,
                    backgroundColor: 'transparent',
                    border: 'none',
                    padding: '0.45rem 0',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: 'var(--text)',
                    outline: 'none',
                    minWidth: 0
                  }}
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                />
                <button
                  type="submit"
                  className="mvp-icon-btn"
                  title="Start Chat"
                  style={{ width: '30px', height: '30px', borderRadius: '9px', flexShrink: 0 }}
                >
                  <Send size={13} />
                </button>
              </form>
              {statusMsg && (
                <p style={{
                  fontSize: '10px',
                  fontWeight: '800',
                  textTransform: 'uppercase',
                  color: statusMsg.includes('FAIL') || statusMsg.includes('NOT FOUND') || statusMsg.includes('CANNOT') || statusMsg.includes('MISSING') ? '#F87171' : 'var(--accent)',
                  margin: '8px 2px 0',
                  letterSpacing: '0.06em'
                }}>
                  {statusMsg}
                </p>
              )}
            </div>

            {/* Conversations List */}
            <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ padding: '0 4px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p style={{ fontSize: '10px', fontWeight: '800', color: '#64748B', letterSpacing: '0.14em', textTransform: 'uppercase', margin: 0 }}>
                  Recent Conversations
                </p>
              </div>
              {conversations.length === 0 ? (
                <div style={{
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  borderRadius: '16px',
                  border: '1px dashed var(--border)',
                  color: '#64748B'
                }}>
                  <MessageSquare size={26} style={{ marginBottom: '8px', opacity: 0.5 }} />
                  <p style={{ fontSize: '12px', fontWeight: '600', margin: '0 0 4px', color: 'var(--text)', opacity: 0.8 }}>No chats yet</p>
                  <p style={{ fontSize: '11px', margin: 0, lineHeight: 1.4 }}>Search a mobile number above or start a new group.</p>
                </div>
              ) : conversations.map(conv => {
                const isActive = currentChat?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    onClick={() => {
                      setCurrentChat(conv);
                      setSelectionMode(false);
                      setSelectedMessageIds([]);
                      setUnreadCounts(prev => ({ ...prev, [conv.id]: 0 }));
                    }}
                    className="mvp-conv-card"
                    data-active={isActive}
                  >
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(59, 130, 246, 0.12)',
                      border: isActive ? '1px solid var(--accent)' : '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      flexShrink: 0
                    }}>
                      {conv.avatar_url ? (
                        <img src={conv.avatar_url} alt={conv.display_name}
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = "https://cdn.vectorstock.com/i/thumbs/27/89/client-flat-icon-vector-15222789.jpg"
                          }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        conv.is_group ? <Users size={19} style={{ color: 'var(--accent)' }} /> : <User size={19} style={{ color: 'var(--accent)' }} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <Hash size={10} style={{ color: 'var(--accent)', opacity: 0.8 }} />
                        <span style={{ fontSize: '9px', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          {conv.is_group ? 'Group' : 'Direct'}
                        </span>
                      </div>
                      <p style={{
                        fontSize: '13px',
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {unreadCounts[conv.id] > 0 && (
                        <div style={{
                          backgroundColor: 'var(--accent)',
                          color: 'white',
                          borderRadius: '999px',
                          padding: '2px 8px',
                          fontSize: '10px',
                          fontWeight: '800',
                          minWidth: '22px',
                          textAlign: 'center',
                          boxShadow: '0 2px 8px rgba(59, 130, 246, 0.45)'
                        }}>
                          {unreadCounts[conv.id]}
                        </div>
                      )}
                      <div style={{ position: 'relative' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenu(activeMenu === conv.id ? null : conv.id);
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#64748B',
                            cursor: 'pointer',
                            padding: '5px',
                            display: 'flex',
                            alignItems: 'center',
                            borderRadius: '8px',
                            transition: 'background 0.2s, color 0.2s'
                          }}
                        >
                          <MoreVertical size={16} />
                        </button>
                        {activeMenu === conv.id && (
                          <div style={{
                            position: 'absolute',
                            right: 0,
                            top: '100%',
                            backgroundColor: 'var(--card)',
                            border: '1px solid var(--border)',
                            borderRadius: '10px',
                            padding: '4px',
                            zIndex: 100,
                            minWidth: '120px',
                            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.4)'
                          }}>
                            <button
                              type="button"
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
                                fontSize: '11px',
                                fontWeight: '800',
                                textAlign: 'left',
                                cursor: 'pointer',
                                borderRadius: '6px',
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
                );
              })}
              <div style={{ marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setIsCreatingGroup(true)}
                  className="mvp-ghost-btn"
                >
                  <Users size={15} />
                  Create New Group
                </button>
              </div>
            </div>

            {/* User Profile (Desktop only or Mobile List) */}
            <div style={{
              padding: '1rem 1.25rem',
              borderTop: '1px solid var(--border)',
              backgroundColor: 'rgba(15, 23, 42, 0.35)',
              marginBottom: isMobile ? '80px' : '0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '11px',
                    backgroundColor: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '900',
                    color: 'white',
                    fontSize: '13px',
                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)'
                  }}>
                    {user?.email?.[0].toUpperCase()}
                  </div>
                  <span style={{
                    position: 'absolute',
                    bottom: -1,
                    right: -1,
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#4ADE80',
                    border: '2px solid var(--card)'
                  }} />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.email?.split('@')[0]}
                  </p>
                  <p style={{ fontSize: '10px', fontWeight: '700', color: '#4ADE80', margin: 0 }}>Online • Active Session</p>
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
            height: '100%',
            minWidth: 0
          }}>
            {currentChat ? (
              <>
                {/* Chat Header */}
                <header style={{
                  height: '72px',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: isMobile ? '0 1rem' : '0 1.75rem',
                  backgroundColor: 'rgba(15, 23, 42, 0.55)',
                  backdropFilter: 'blur(12px)',
                  flexShrink: 0
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', minWidth: 0 }}>
                    {isMobile && (
                      <button
                        type="button"
                        onClick={() => setMobileView('list')}
                        className="mvp-icon-btn"
                        style={{ width: '36px', height: '36px', flexShrink: 0 }}
                        aria-label="Back to Inboxes"
                      >
                        <ArrowLeft size={18} />
                      </button>
                    )}
                    <div
                      onClick={() => handleAvatarClick(currentChat.is_group)}
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '13px',
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        cursor: currentChat.is_group ? 'default' : 'pointer',
                        flexShrink: 0
                      }}>
                      {currentChat.avatar_url ? (
                        <img src={currentChat.avatar_url} alt={currentChat.display_name}
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = "https://cdn.vectorstock.com/i/thumbs/27/89/client-flat-icon-vector-15222789.jpg"
                          }} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        currentChat.is_group ? <Users size={20} style={{ color: 'var(--accent)' }} /> : <User size={20} style={{ color: 'var(--accent)' }} />
                      )}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{
                        fontSize: '14px',
                        fontWeight: '800',
                        color: 'var(--text)',
                        margin: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {currentChat.display_name}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                        <span className="mvp-pulse-dot" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4ADE80' }} />
                        <p style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          color: '#4ADE80',
                          margin: 0,
                          letterSpacing: '0.04em'
                        }}>
                          Live Connection Active
                        </p>
                      </div>
                    </div>
                  </div>
                  {!isMobile && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {selectionMode ? (
                        <>
                          <span style={{ fontSize: '11px', fontWeight: '700', color: '#94A3B8', marginRight: '4px' }}>
                            {selectedMessageIds.length} selected
                          </span>
                          <button type="button" onClick={handleCopySelected} title="COPY" className="mvp-icon-btn" style={{ padding: '7px 10px' }}><Copy size={16} /></button>
                          <button type="button" onClick={handleDeleteSelected} title="DELETE" className="mvp-icon-btn" style={{ padding: '7px 10px', color: '#EF4444', borderColor: 'rgba(239, 68, 68, 0.35)', background: 'rgba(239, 68, 68, 0.1)' }}><Trash2 size={16} /></button>
                          <button type="button" onClick={() => { setSelectionMode(false); setSelectedMessageIds([]); }} style={{ fontSize: '11px', fontWeight: '700', color: '#94A3B8', background: 'transparent', border: '1px solid var(--border)', borderRadius: '10px', padding: '7px 12px', cursor: 'pointer' }}>Cancel</button>
                        </>
                      ) : (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 10px',
                          borderRadius: '999px',
                          border: '1px solid var(--border)',
                          backgroundColor: 'rgba(59, 130, 246, 0.06)'
                        }}>
                          <ShieldCheck size={15} style={{ color: 'var(--accent)' }} />
                          <span style={{ fontSize: '10px', fontWeight: '700', color: '#94A3B8', letterSpacing: '0.05em' }}>E2E</span>
                        </div>
                      )}
                    </div>
                  )}
                  {isMobile && selectionMode && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button type="button" onClick={handleCopySelected} className="mvp-icon-btn" style={{ width: '34px', height: '34px' }}><Copy size={16} /></button>
                      <button type="button" onClick={handleDeleteSelected} className="mvp-icon-btn" style={{ width: '34px', height: '34px', color: '#EF4444', background: 'rgba(239,68,68,0.1)' }}><Trash2 size={16} /></button>
                      <button type="button" onClick={() => { setSelectionMode(false); setSelectedMessageIds([]); }} className="mvp-icon-btn" style={{ width: '34px', height: '34px', color: '#94A3B8' }}><X size={16} /></button>
                    </div>
                  )}
                </header>

                {/* Messages List */}
                <div
                  ref={messagesContainerRef}
                  onScroll={handleScroll}
                  className="custom-scrollbar"
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: isMobile ? '1.25rem 1rem' : '1.5rem 2rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                    backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px)',
                    backgroundSize: '22px 22px'
                  }}
                >
                  {messages.length === 0 ? (
                    <div style={{ margin: 'auto', textAlign: 'center', opacity: 0.65, padding: '2rem' }}>
                      <MessageSquare size={36} style={{ color: 'var(--accent)', marginBottom: '10px', opacity: 0.7 }} />
                      <p style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text)', margin: '0 0 4px' }}>No messages yet</p>
                      <p style={{ fontSize: '11px', color: '#64748B', margin: 0 }}>Send a message below to start the conversation.</p>
                    </div>
                  ) : messages.map(msg => {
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
                          maxWidth: isMobile ? '84%' : '68%',
                          padding: '0.85rem 1.15rem',
                          borderRadius: '18px',
                          border: isSelected ? '2px solid var(--accent)' : '1px solid',
                          backgroundColor: isMe ? 'var(--accent)' : 'var(--card)',
                          borderColor: isMe ? (isSelected ? 'white' : 'var(--accent)') : (isSelected ? 'var(--accent)' : 'var(--border)'),
                          color: isMe ? 'white' : 'var(--text)',
                          position: 'relative',
                          borderBottomRightRadius: isMe ? '4px' : '18px',
                          borderBottomLeftRadius: !isMe ? '4px' : '18px',
                          boxShadow: isMe ? '0 8px 20px -6px rgba(59, 130, 246, 0.4)' : '0 4px 12px -4px rgba(0, 0, 0, 0.25)',
                          opacity: selectionMode && !isSelected ? 0.55 : 1,
                          transform: isSelected ? 'scale(1.015)' : 'scale(1)',
                          transition: 'all 0.18s ease',
                          overflow: 'hidden'
                        }}>
                          {currentChat.is_group && !isMe && msg.senderName && (
                            <div style={{
                              fontSize: '10px',
                              fontWeight: '800',
                              color: 'var(--accent)',
                              marginBottom: '4px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em'
                            }}>
                              {msg.senderName}
                            </div>
                          )}
                          {msg.message_type === 'image' && msg.media_url && (
                            <div style={{ marginBottom: '8px', borderRadius: '12px', overflow: 'hidden' }}>
                              <img src={msg.media_url} alt="Media" style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }} />
                            </div>
                          )}
                          {msg.message_type === 'video' && msg.media_url && (
                            <div style={{ marginBottom: '8px', borderRadius: '12px', overflow: 'hidden' }}>
                              <video src={msg.media_url} controls style={{ width: '100%', maxHeight: '300px' }} />
                            </div>
                          )}
                          {msg.message_type === 'audio' && msg.media_url && (
                            <div style={{ marginBottom: '8px' }}>
                              <audio src={msg.media_url} controls style={{ width: '100%' }} />
                            </div>
                          )}
                          {msg.message_type === 'file' && msg.media_url && (
                            <div style={{
                              marginBottom: '8px',
                              padding: '10px',
                              backgroundColor: 'rgba(0,0,0,0.15)',
                              borderRadius: '12px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px'
                            }}>
                              <FileText size={22} />
                              <div style={{ flex: 1, overflow: 'hidden' }}>
                                <p style={{ fontSize: '12px', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0 }}>
                                  Attachment
                                </p>
                              </div>
                              <a href={msg.media_url} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
                                <Download size={18} />
                              </a>
                            </div>
                          )}

                          {msg.content && (
                            <p style={{ fontSize: isMobile ? '13px' : '14px', fontWeight: '500', lineHeight: '1.5', margin: 0, wordBreak: 'break-word' }}>
                              {msg.content}
                            </p>
                          )}

                          <div style={{
                            fontSize: '10px',
                            fontWeight: '700',
                            opacity: 0.72,
                            marginTop: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: isMe ? 'flex-end' : 'flex-start',
                            gap: '5px'
                          }}>
                            <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {msg.status && isMe && (
                              <>
                                <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                                  {msg.status === "sending" && <Loader2 size={13} className="animate-spin" />}
                                  {msg.status === "sent" && <Check size={13} />}
                                  {msg.status === "failed" && <AlertCircle size={13} color="#FCA5A5" />}
                                  {msg.status === "delivered" && <CheckCheck size={13} />}
                                  {msg.status === "seen" && <CheckCircle size={13} />}
                                </span>
                                {msg.status === "failed" && (
                                  <button
                                    type="button"
                                    onClick={() => processOutgoingQueue()}
                                    style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '12px', padding: 0, lineHeight: 1 }}
                                    title="Retry Sending"
                                  >
                                    🔄
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div style={{
                  padding: isMobile ? '0.85rem 1rem' : '1rem 1.5rem',
                  borderTop: '1px solid var(--border)',
                  backgroundColor: 'rgba(15, 23, 42, 0.55)',
                  backdropFilter: 'blur(12px)',
                  paddingBottom: isMobile ? '96px' : '1rem',
                  flexShrink: 0
                }}>
                  {filePreview && (
                    <div style={{ marginBottom: '10px', position: 'relative', width: 'fit-content' }}>
                      <img src={filePreview} alt="Preview" style={{ maxHeight: '100px', borderRadius: '10px', border: '2px solid var(--accent)' }} />
                      <button type="button" onClick={() => { setSelectedFile(null); setFilePreview(null); }} style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#EF4444', color: 'white', border: 'none', borderRadius: '50%', width: '22px', height: '22px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>×</button>
                    </div>
                  )}
                  {selectedFile && !filePreview && (
                    <div style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', backgroundColor: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '10px', width: 'fit-content' }}>
                      <FileText size={16} style={{ color: 'var(--accent)' }} />
                      <span style={{ fontSize: '11px', color: 'var(--text)', fontWeight: '600' }}>{selectedFile.name}</span>
                      <button type="button" onClick={() => setSelectedFile(null)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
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
                    <div className="mvp-input-shell" style={{ flex: 1, borderRadius: '18px', padding: '0.3rem 0.45rem 0.3rem 1rem' }}>
                      <input
                        placeholder="Type a message..."
                        style={{
                          flex: 1,
                          backgroundColor: 'transparent',
                          border: 'none',
                          padding: '0.6rem 0',
                          fontSize: '13px',
                          fontWeight: '500',
                          color: 'var(--text)',
                          outline: 'none',
                          minWidth: 0
                        }}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                      />

                      {/* Attach button inside input */}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mvp-icon-btn"
                        style={{
                          width: '36px',
                          height: '36px',
                          backgroundColor: 'transparent',
                          border: 'none',
                          color: '#94A3B8',
                          flexShrink: 0
                        }}
                        title="Attach File"
                      >
                        <Paperclip size={18} />
                      </button>
                    </div>

                    {/* Send button */}
                    <button
                      type="submit"
                      disabled={isSending || (!newMessage.trim() && !selectedFile)}
                      className="enable-btn"
                      title="Send Message"
                    >
                      <Send size={18} />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center' }}>
                <div style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: '26px',
                  backgroundColor: 'rgba(59, 130, 246, 0.08)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                  boxShadow: '0 0 32px rgba(59, 130, 246, 0.12)'
                }}>
                  <MessageSquare size={36} style={{ color: 'var(--accent)' }} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text)', margin: '0 0 6px' }}>
                  Select a Conversation
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0, maxWidth: '280px', lineHeight: 1.5 }}>
                  Choose an existing chat from your inbox or search a mobile number to start messaging.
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
      backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(59, 130, 246, 0.08), transparent 45%), radial-gradient(circle at 80% 80%, rgba(59, 130, 246, 0.06), transparent 45%)',
      height: '100vh',
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: isMobile ? '0' : '1.25rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        width: '100%',
        height: '100%',
        maxWidth: isMobile ? 'none' : '1360px',
        maxHeight: isMobile ? 'none' : '880px',
        backgroundColor: 'var(--bg)',
        border: isMobile ? 'none' : '1px solid var(--border)',
        borderRadius: isMobile ? '0' : '1.75rem',
        boxShadow: isMobile ? 'none' : '0 25px 60px -15px rgba(0, 0, 0, 0.6)',
        display: 'flex',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {/* Navigation Rail (Desktop Far Left) / Bottom Nav (Mobile) */}
        {!isMobile ? (
          <nav style={{
            width: '84px',
            backgroundColor: 'var(--card)',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '1.25rem 0',
            gap: '0.75rem',
            zIndex: 50,
            flexShrink: 0
          }}>
            {[
              { icon: MessageSquare, id: 0, label: 'DATA' },
              { icon: ClipboardCheck, id: 1, label: 'TASKS' },
              { icon: Phone, id: 2, label: 'CALLS' },
              { icon: ImageIcon, id: 3, label: 'POSTS' },
              { icon: Smile, id: 4, label: 'PROFILE' }
            ].map((tab) => {
              const isActive = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedTab(tab.id)}
                  className="mvp-nav-tab"
                  data-active={isActive}
                >
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <tab.icon size={21} style={{
                      filter: isActive ? 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.55))' : 'none'
                    }} />
                    {tab.id === 0 && totalUnread > 0 && (
                      <div style={{
                        position: 'absolute',
                        top: -6,
                        right: -9,
                        minWidth: '16px',
                        height: '16px',
                        padding: '0 4px',
                        backgroundColor: '#EF4444',
                        color: 'white',
                        borderRadius: '999px',
                        fontSize: '9px',
                        fontWeight: '900',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 0 8px rgba(239, 68, 68, 0.65)'
                      }}>
                        {totalUnread > 99 ? '99+' : totalUnread}
                      </div>
                    )}
                    {tab.id === 2 && globalCallState === 'RINGING' && (
                      <div className="mvp-pulse-dot" style={{
                        position: 'absolute',
                        top: -3,
                        right: -3,
                        width: '9px',
                        height: '9px',
                        backgroundColor: '#EF4444',
                        borderRadius: '50%',
                        boxShadow: '0 0 8px rgba(239, 68, 68, 0.8)'
                      }} />
                    )}
                  </div>
                  <span style={{
                    fontSize: '9px',
                    fontWeight: isActive ? '900' : '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    opacity: isActive ? 1 : 0.72
                  }}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>
        ) : (
          <nav style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: '76px',
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            backdropFilter: 'blur(16px)',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            zIndex: 1000,
            padding: '0 0.5rem'
          }}>
            {[
              { icon: MessageSquare, id: 0, label: 'DATA' },
              { icon: ClipboardCheck, id: 1, label: 'TASKS' },
              { icon: Phone, id: 2, label: 'CALLS' },
              { icon: ImageIcon, id: 3, label: 'POSTS' },
              { icon: Smile, id: 4, label: 'PROFILE' }
            ].map((tab) => {
              const isActive = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSelectedTab(tab.id)
                    if (tab.id === 0) setMobileView('list')
                  }}
                  className="mvp-mobile-tab"
                  data-active={isActive}
                >
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <tab.icon size={20} />
                    {((tab.id === 0 && totalUnread > 0) || (tab.id === 2 && globalCallState === 'RINGING')) && (
                      <div className={tab.id === 2 ? 'mvp-pulse-dot' : ''} style={{
                        position: 'absolute',
                        top: -3,
                        right: -4,
                        width: '8px',
                        height: '8px',
                        backgroundColor: '#EF4444',
                        borderRadius: '50%',
                        boxShadow: '0 0 6px rgba(239, 68, 68, 0.65)'
                      }} />
                    )}
                  </div>
                  <span style={{
                    fontSize: '9px',
                    fontWeight: isActive ? '900' : '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em'
                  }}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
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

