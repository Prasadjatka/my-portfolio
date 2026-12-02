'use client'

import React, { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Trash2, Ban, Settings, Phone, Users, Grid3X3, Delete, PhoneOff, Mic, MicOff, Video, VideoOff, Volume2, User, Copy, ClipboardPaste } from 'lucide-react'

type CallState = 'IDLE' | 'DIALING' | 'RINGING' | 'CONNECTED'

export default function CallsTab({ isMobile, user, onCallStateChange }: { isMobile: boolean, user: any, onCallStateChange?: (state: string) => void }) {
  const [bannerExpanded, setBannerExpanded] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [dialedNumber, setDialedNumber] = useState('')
  const [callState, setCallState] = useState<CallState>('IDLE')
  const [isMuted, setIsMuted] = useState(false)
  const [isCameraOff, setIsCameraOff] = useState(false)
  const [callType, setCallType] = useState<'audio' | 'video'>('audio')
  const [targetId, setTargetId] = useState<string>('')
  const [logs, setLogs] = useState<any[]>([])
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null)
  
  useEffect(() => {
    if (onCallStateChange) {
      onCallStateChange(callState);
    }
  }, [callState, onCallStateChange]);

  // Settings State (Loaded from localStorage)
  const [dataSaver, setDataSaver] = useState(false)
  const [echoCancellation, setEchoCancellation] = useState(true)

  useEffect(() => {
    setDataSaver(localStorage.getItem('data_saver') === 'true')
    setEchoCancellation(localStorage.getItem('echo_cancellation') !== 'false') // default true
  }, [])
const [peerProfile, setPeerProfile] = useState<{
  id: string
  name: string
  avatar?: string
} | null>(null)

// sample logs
const sampleLogs = [
  { name: "John Doe", subtitle: "Incoming • 9:20 AM", accent: "#10b981", id: "63435661-8975-430c-8438-e6d7877995f5" },
  { name: "Sarah Miller", subtitle: "Missed • 8:15 AM", accent: "#f43f5e", id: "mock-id-2" },
  { name: "Global Uplink", subtitle: "Outgoing • 4:00 PM", accent: "#94a3b8", id: "mock-id-3" },
]


// ===== Network Strength State =====
const [networkBars, setNetworkBars] = useState([true, true, true, true]) // default full bars

useEffect(() => {
  if (!isMobile) return;
  
  const updateNetwork = () => {
    const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection
    if (!conn) return

    let bars = [false, false, false, false]
    switch (conn.effectiveType) {
      case 'slow-2g': bars = [true, false, false, false]; break
      case '2g':      bars = [true, true, false, false]; break
      case '3g':      bars = [true, true, true, false]; break
      case '4g':      bars = [true, true, true, true]; break
      default:        bars = [true, true, true, true]; break
    }
    setNetworkBars(bars)
  }

  updateNetwork() // initial check

  const conn = (navigator as any).connection
  if (conn && conn.addEventListener) {
    conn.addEventListener('change', updateNetwork)
  }

  return () => {
    if (conn && conn.removeEventListener) {
      conn.removeEventListener('change', updateNetwork)
    }
  }
}, [])

useEffect(() => {
  loadLogs()
}, [])
// Save log on window close if call is active
useEffect(() => {
  const handleBeforeUnload = () => {
    if (callState !== 'IDLE') {
      endCall()
    }
  }
  window.addEventListener('beforeunload', handleBeforeUnload)
  return () => window.removeEventListener('beforeunload', handleBeforeUnload)
}, [callState])

  /* ===============================
     WORKING CALL LOGIC (FROM NEW FILE)
  =============================== */
  const channel = useRef<any>(null)
  const pc = useRef<RTCPeerConnection | null>(null)
  const pendingCandidates = useRef<RTCIceCandidate[]>([])
  const localVideo = useRef<HTMLVideoElement>(null)
  const remoteVideo = useRef<HTMLVideoElement>(null)
  const localAudio = useRef<HTMLAudioElement>(null)
  const remoteAudio = useRef<HTMLAudioElement>(null)
  const peerId = useRef<string | null>(null)
  const iceServers = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    {
      urls: "turn:openrelay.metered.ca:80",
      username: "openrelayproject",
      credential: "openrelayproject"
    },
    {
      urls: "turn:openrelay.metered.ca:443",
      username: "openrelayproject",
      credential: "openrelayproject"
    }
  ]
}

  const pasteUUID = async () => {
    const text = await navigator.clipboard.readText()
	// Keep only digits
  const digitsOnly = text.replace(/\D/g, '')

  if (digitsOnly) {
    setDialedNumber(digitsOnly)
  } else {
    alert('Clipboard does not contain a valid phone number')
  }
  }

  const addDigit = (digit: string) => {
    setDialedNumber(prev => prev + digit)
  }
  
//const activeOfferRef = useRef<RTCSessionDescriptionInit | null>(null);
const activeOfferRef = useRef<RTCSessionDescriptionInit | null>(null) // store incoming offer for receiver
const ringTimeoutRef = useRef<NodeJS.Timeout | null>(null) // for caller timeout

const callSessionRef = useRef<{
  call_id: string | null
  started_at: number | null       // when the call session began (ringing/dialing)
  connected_at: number | null     // when the call was actually answered (talk start)
  direction: "incoming" | "outgoing" | null
  wasConnected: boolean
}>({
  call_id: null,
  started_at: null,
  connected_at: null,
  direction: null,
  wasConnected: false
})

// removed not now state
  useEffect(() => {
    if (!user) return

    channel.current = supabase.channel(`call-signals-${user.id}`)

    channel.current
  .on("broadcast", { event: "signal" }, async (payload: any) => {
    const msg = payload.payload

    if (msg.to !== user.id) return

    if (msg.type === "offer") {
      // Receiver side
      peerId.current = msg.from
      setTargetId(msg.from)
      setCallType(msg.callType || 'audio')
      setCallState("RINGING")
      activeOfferRef.current = msg.offer // store offer for acceptCall
	  loadPeerProfile(msg.from)
	  callSessionRef.current = {
  call_id: msg.call_id || crypto.randomUUID(),
  started_at: Date.now(),
  connected_at: null,
  direction: "incoming",
  wasConnected: false
}

    } else if (msg.type === "answer") {
      // Caller side: call accepted
      await pc.current!.setRemoteDescription(msg.answer)
      setCallState("CONNECTED")
      callSessionRef.current.wasConnected = true
      callSessionRef.current.connected_at = Date.now() // ✅ stamp actual talk start
      if (ringTimeoutRef.current) {
        clearTimeout(ringTimeoutRef.current)
        ringTimeoutRef.current = null
      }

    } else if (msg.type === "ice") {
      if (!pc.current?.remoteDescription) {
        pendingCandidates.current.push(msg.candidate)
        return
      }
      try {
        await pc.current!.addIceCandidate(msg.candidate)
      } catch (e) {
        console.log(e)
      }
    } else if (msg.type === "hangup") {
      // ANY user ends call
      if (msg.from !== user.id) {
        endCall(msg.status) // reset UI for the other user, pass status if provided
      }
    }
  })
      .subscribe()

    return () => {
      channel.current?.unsubscribe()
    }
  }, [user])

  async function createPeer(activeCallType: string) {
  pc.current = new RTCPeerConnection(iceServers) // always create fresh PC

  pc.current.onicecandidate = (event) => {
    if (event.candidate) {
      send({
        type: "ice",
        candidate: event.candidate,
        to: peerId.current,
        from: user.id
      })
    }
  }

  pc.current.ontrack = (event) => {
  if (activeCallType === 'video') {
    if (!remoteVideo.current) return
    remoteVideo.current.srcObject = event.streams[0]
    remoteVideo.current.onloadedmetadata = () => {
      remoteVideo.current?.play().catch(err => console.error("Remote video play failed:", err))
    }
  } else {
    if (!remoteAudio.current) return
    remoteAudio.current.srcObject = event.streams[0]
    remoteAudio.current.onloadedmetadata = () => {
      remoteAudio.current?.play().catch(err => console.error("Remote audio play failed:", err))
    }
  }
}

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ 
      audio: { echoCancellation: echoCancellation },
      video: activeCallType === 'video'
    })
  } catch (err: any) {
    if (err.name === 'NotReadableError' || err.message?.includes('Device in use') || err.message?.includes('track is already in use')) {
      alert("Camera/Microphone is already in use. When testing on the same laptop in multiple tabs, only the first tab can access the camera. Please try an audio call instead.");
    } else {
      console.error("Media error:", err);
      alert("Could not access media devices: " + err.message);
    }
    throw err; // Abort peer creation
  }

  if (activeCallType === 'video') {
    if (localVideo.current) {
      localVideo.current.srcObject = stream
      localVideo.current.onloadedmetadata = () => {
        localVideo.current?.play().catch(e => console.error(e))
      }
    }
  } else {
    if (localAudio.current) {
      localAudio.current.srcObject = stream
      localAudio.current.onloadedmetadata = () => {
        localAudio.current?.play().catch(e => console.error(e))
      }
    }
  }

  // ⚡ Safety check: make sure pc.current still exists
  if (pc.current) {
    stream.getTracks().forEach((track) => {
      const sender = pc.current!.addTrack(track, stream)
      
      // Data Saver: Limit bitrate if enabled
      if (dataSaver && track.kind === 'audio') {
        const params = sender.getParameters()
        if (!params.encodings) params.encodings = [{}]
        params.encodings[0].maxBitrate = 16000 // 16kbps for low data
        sender.setParameters(params).catch(e => console.error("Data saver error:", e))
      }
    })

    pc.current.onconnectionstatechange = () => {
      console.log("Connection state:", pc.current?.connectionState)
      if (pc.current?.connectionState === 'disconnected' || 
          pc.current?.connectionState === 'failed' || 
          pc.current?.connectionState === 'closed') {
        endCall()
      }
    }
  } else {
    console.warn("[createPeer] pc.current is null, skipping addTrack")
  }
}

async function acceptCall() {
  if (!peerId.current || !activeOfferRef.current) return

  try {
    await createPeer(callType)

    await pc.current!.setRemoteDescription(activeOfferRef.current)

    // Add any pending ICE candidates received before peer connection
    for (const c of pendingCandidates.current) {
      await pc.current!.addIceCandidate(c)
    }
    pendingCandidates.current = []

    const answer = await pc.current!.createAnswer()
    await pc.current!.setLocalDescription(answer)

    send({
      type: "answer",
      answer,
      to: peerId.current,
      from: user.id
    })

    setCallState("CONNECTED")
    callSessionRef.current.wasConnected = true
    callSessionRef.current.connected_at = Date.now() // ✅ stamp actual talk start (receiver side)
    activeOfferRef.current = null // clear after accepting
  } catch (err) {
    console.error(err)
    endCall()
  }
}

  async function send(msg: any) {
    const targetChannel = supabase.channel(`call-signals-${msg.to}`)
    await targetChannel.send({
      type: "broadcast",
      event: "signal",
      payload: msg
    })
  }

  async function startCall(type: 'audio' | 'video' = 'audio') {
  if (!dialedNumber) return
  setCallType(type)

  try {
    // Hide the keypad sheet immediately
    setSheetOpen(false)
    // Fetch the UUID from the profiles table using phone number
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('phone', dialedNumber)
      .single()

    if (error || !data) {
      alert('User not found with this phone number')
      return
    }

    const targetUUID = data.id
    peerId.current = targetUUID
    setTargetId(targetUUID)
    setCallState('DIALING')
    loadPeerProfile(targetUUID)
    const cid = crypto.randomUUID()
    callSessionRef.current = {
      call_id: cid,
      started_at: Date.now(),
      connected_at: null,
      direction: "outgoing",
      wasConnected: false
    }
    await createPeer(type)

    const offer = await pc.current!.createOffer()
    await pc.current!.setLocalDescription(offer)

    send({
      type: 'offer',
      offer,
      callType: type,
      to: targetUUID,
      from: user.id,
      call_id: cid
    })

    // Auto reset after 30s if no answer
    ringTimeoutRef.current = setTimeout(() => {
      if (callState === 'DIALING') {
        endCall()
        alert('Call not answered')
      }
    }, 30000)
  } catch (err) {
    console.error(err)
    alert('Error initiating call')
  }
}

  function endCall(remoteStatus?: "answered" | "missed" | "declined") {
  if (pc.current) {
    pc.current.close()
    pc.current = null
  }

  const currentSession = { ...callSessionRef.current }

  // 1. Determine status
  let status: "answered" | "missed" | "declined"
  if (remoteStatus) {
    status = remoteStatus
  } else if (currentSession.wasConnected) {
    status = "answered"
  } else {
    // Not connected
    if (currentSession.direction === "outgoing") {
      status = "missed"
    } else {
      status = "declined" // Receiver manually clicked hangup while ringing
    }
  }

  // 2. send hangup to peer
  if (peerId.current) {
    send({
      type: "hangup",
      from: user.id,
      to: peerId.current,
      status: status // send our version of status to peer
    })
  }
  
  if (peerId.current && currentSession.started_at && currentSession.direction) {
    const ended_at = Date.now()
    const started_at = currentSession.started_at
    // Duration: only count actual talk time (connected_at → ended_at)
    // Fall back to started_at if connected_at was not stamped (edge case)
    // If call was never connected, duration is 0
    const talkStart = currentSession.connected_at ?? currentSession.started_at
    const duration = (currentSession.wasConnected && talkStart)
      ? Math.floor((ended_at - talkStart) / 1000)
      : 0

    addCallLog({
      id: currentSession.call_id || crypto.randomUUID(),
      caller_id: currentSession.direction === "outgoing" ? user.id : peerId.current,
      callee_id: currentSession.direction === "outgoing" ? peerId.current : user.id,
      status,
      started_at,
      ended_at,
      duration,
      type: callType
    })
  }

  callSessionRef.current = {
    call_id: null,
    started_at: null,
    connected_at: null,
    direction: null,
    wasConnected: false
  }
  setCallState("IDLE")
  setTargetId("")
  peerId.current = null
  activeOfferRef.current = null
  setPeerProfile(null)

  // clear ringing timeout if exists
  if (ringTimeoutRef.current) {
    clearTimeout(ringTimeoutRef.current)
    ringTimeoutRef.current = null
  }
}

  function toggleMute() {
    if (!localAudio.current?.srcObject) return
    const stream = localAudio.current.srcObject as MediaStream
    const track = stream.getAudioTracks()[0]
    track.enabled = !track.enabled
    setIsMuted(!track.enabled)
  }

  function toggleCamera() {
    if (!localVideo.current?.srcObject) return
    const stream = localVideo.current.srcObject as MediaStream
    const track = stream.getVideoTracks()[0]
    if (track) {
      track.enabled = !track.enabled
      setIsCameraOff(!track.enabled)
    }
  }

  function copyMyId() {
    if (!user?.id) return
    navigator.clipboard.writeText(user.id)
    alert("Copied your ID")
  }

async function addCallLog({
  id,
  caller_id,
  callee_id,
  status,
  started_at,
  ended_at,
  duration,
  type
}: {
  id: string
  caller_id: string
  callee_id: string
  status: "answered" | "missed" | "declined"
  started_at: number
  ended_at: number
  duration: number
  type: string
}) {
  // 1. Save to Supabase (Use upsert if both clients might save)
  const { error } = await supabase
    .from("call_logs")
    .upsert({
      id,
      caller_id,
      callee_id,
      status,
      start_time: new Date(started_at).toISOString(),
      end_time: new Date(ended_at).toISOString(),
      duration,
      type: type
    })

  if (error) {
    console.error("Error saving call log to Supabase:", error)
  }

  // 2. Local Fallback (keep latest 30)
  const existing = JSON.parse(localStorage.getItem("call_logs") || "[]")
  const newLog = {
    id,
    caller_id,
    callee_id,
    status,
    started_at,
    ended_at,
    duration,
    peer_id: caller_id === user.id ? callee_id : caller_id,
    direction: caller_id === user.id ? "outgoing" : "incoming"
  }
  const updated = [newLog, ...existing].slice(0, 30)
  localStorage.setItem("call_logs", JSON.stringify(updated))
  
  // Refresh logs list
  loadLogs()
}

async function loadLogs() {
  if (!user) return

  // Fetch from Supabase
  const { data: supabaseLogs, error: logError } = await supabase
    .from("call_logs")
    .select("*")
    .or(`caller_id.eq.${user.id},callee_id.eq.${user.id}`)
    .order('start_time', { ascending: false })
    .limit(50)

  if (logError) {
    console.error("Error loading logs from Supabase:", logError)
    // Fallback to local if Supabase fails
    const stored = JSON.parse(localStorage.getItem("call_logs") || "[]")
    processLogs(stored)
    return
  }

  processLogs(supabaseLogs)
}

async function processLogs(rawLogs: any[]) {
  if (!rawLogs.length) {
    setLogs([])
    return
  }

  const peerIds = Array.from(new Set(rawLogs.map((l: any) => 
    l.caller_id === user.id ? l.callee_id : l.caller_id
  )))

  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, phone")
    .in("id", peerIds)

  if (profileError) {
    console.error(profileError)
    return
  }

  const profileMap: any = {}
  profiles?.forEach(p => profileMap[p.id] = p)

  const merged = rawLogs.map((log: any) => {
    const isOutgoing = (log.caller_id === user.id)
    const peer_id = isOutgoing ? log.callee_id : log.caller_id
    const profile = profileMap[peer_id]

    return {
      id: peer_id,
      name: profile?.display_name || "Unknown",
      phone: profile?.phone || '',
      avatar: profile?.avatar_url,
      direction: isOutgoing ? "outgoing" : "incoming",
      status: log.status,
  type: log.type, 
      started_at: log.start_time ? new Date(log.start_time).getTime() : log.started_at,
      duration: log.duration
    }
  })

  setLogs(merged)
}

async function loadPeerProfile(peerId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, phone")
    .eq("id", peerId)
    .single()

  if (error) {
    console.error(error)
    setPeerProfile({
      id: peerId,
      name: peerId.slice(0, 8),
      avatar: undefined
    })
    return
  }

  setPeerProfile({
    id: data.id,
    name: data.display_name || data.id.slice(0, 8),
    avatar: data.avatar_url
  })
}

  /* ===============================
     UI (UPDATED FROM OLD FILE)
  =============================== */

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', 
              background: 'var(--bg)',
			  color: "var(--text)", position: 'relative', overflow: 'hidden' }}>
      <audio ref={localAudio} autoPlay muted />
      <audio ref={remoteAudio} autoPlay />
      <video
        ref={localVideo}
        autoPlay
        muted
        playsInline
        style={{
          display: callState !== 'IDLE' && callType === 'video' ? 'block' : 'none',
          width: 120,
          height: 160,
          position: 'absolute',
          bottom: isMobile ? 180 : 100,
          right: 20,
          zIndex: 50,
          borderRadius: 12,
          border: '2px solid var(--accent)',
          backgroundColor: '#000',
          objectFit: 'cover'
        }}
      />
      <video
        ref={remoteVideo}
        autoPlay
        playsInline
        style={{
          display: callState === 'CONNECTED' && callType === 'video' ? 'block' : 'none',
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          backgroundColor: '#000',
          zIndex: 40
        }}
      />

      {/* Banner */}
      <div style={{ 
              background: 'var(--accent-soft)',
			  color: "var(--text)", borderBottom: '1px solid #334155'}}>
        <div
          onClick={() => { setBannerExpanded(!bannerExpanded); setSettingsOpen(false); }}
          style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
  {/* Network strength bars */}
<div style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
  {[4, 8, 12, 16].map((h, i) => (
    <div
      key={i}
      style={{
        width: 3,
        height: h,
        borderRadius: 2,
        background: networkBars[i] ? '#4ade80' : '#334155' // green if active, gray if not
      }}
    />
  ))}
</div>

  {/* Call state text */}
  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
    {callState === 'IDLE' ? 'VoLTE' : callState}
  </div>
</div>
          <div style={{ position: 'absolute', right: 20, fontSize: 12 }}>
            {bannerExpanded ? '▲' : '▼'}
          </div>
        </div>

        {bannerExpanded && (
          <div style={{ padding: '10px 20px 20px' }}>
            
            {/* Top Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: 20 }}>
              <TopActionButton icon={<Trash2 size={22} />} label="Clear" onClick={() => alert("Clear History")} />
              <TopActionButton icon={<Ban size={22} />} label="Blocklist" onClick={() => alert("Blocklist")} />
              <TopActionButton icon={<Settings size={22} />} label="Settings" onClick={() => setSettingsOpen(!settingsOpen)} active={settingsOpen} />
            </div>

            {settingsOpen && (
              <div style={{ background: 'var(--card)', borderRadius: 16, padding: '0 16px' }}>
                <IOSSwitch 
                  title="Data Saver Mode" 
                  subtitle="Reduce background data usage" 
                  enabled={dataSaver} 
                  onToggle={(val) => {
                    setDataSaver(val)
                    localStorage.setItem('data_saver', val.toString())
                  }} 
                />
                <IOSSwitch 
                  title="Echo Cancellation" 
                  subtitle="Improve call clarity" 
                  enabled={echoCancellation} 
                  onToggle={(val) => {
                    setEchoCancellation(val)
                    localStorage.setItem('echo_cancellation', val.toString())
                  }} 
                />
                <NetworkTypeSelector />
              </div>
            )}
          </div>
        )}
      </div>

      {/* CALL UI */}
      {callState === 'IDLE' ? (
  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', paddingBottom: 120 }}>

  {/* Scrollable Logs */}
  <div
  style={{
    height: isMobile ? '80vh' :'60vh',
    overflowY: 'auto',
    scrollBehavior: 'smooth',
    padding: '0 20px',
    marginTop: 20
  }}
>
    {logs.length === 0 && (
      <div style={{ color: '#64748b', fontSize: 13 }}>
        No recent calls
      </div>
    )}

    {(() => {
      const { today, yesterday, older } = groupLogsByDay(logs)
      const renderLog = (log: any) => {
        const durationText = log.duration > 0 ? ` • ${Math.floor(log.duration / 60)}m ${log.duration % 60}s` : ""
        const subtitle = `${log.direction === "incoming" ? "Incoming" : "Outgoing"} • ` +
          new Date(log.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + durationText
        const accent = log.status === "missed" || log.status === "declined" ? "#f43f5e" : log.direction === "incoming" ? "#10b981" : "#94a3b8"
const callType = log.type === 'audio' ? 'Audio Call' : 'Video Call'
        return (
      <CallItem
        key={log.started_at + '-' + log.id}
        name={log.name}
        subtitle={subtitle}
        accent={accent}
        avatar={log.avatar}
        started_at={log.started_at}
        duration={log.duration}
        status={log.status}
		call_type={callType}
        isExpanded={expandedLogId === (log.started_at + '-' + log.id)}
        onToggle={() => setExpandedLogId(prev => prev === (log.started_at + '-' + log.id) ? null : (log.started_at + '-' + log.id))}
        onCall={() => {
          setDialedNumber(log.phone || '')
          setSheetOpen(true)
        }}
        onVideoCall={() => {
          setDialedNumber(log.phone || '')
          startCall('video')
        }}
      />
    )
      }

      return (
        <>
          {today.length > 0 && (
            <>
              <div style={{ fontSize: 11, textTransform: 'uppercase', color: '#94a3b8', marginBottom: 10 }}>Today</div>
              {today.map(renderLog)}
            </>
          )}
          {yesterday.length > 0 && (
            <>
              <div style={{ fontSize: 11, textTransform: 'uppercase', color: '#94a3b8', margin: '20px 0 10px' }}>Yesterday</div>
              {yesterday.map(renderLog)}
            </>
          )}
          {older.length > 0 && (
            <>
              <div style={{ fontSize: 11, textTransform: 'uppercase', color: '#94a3b8', margin: '20px 0 10px' }}>Older</div>
              {older.map(renderLog)}
            </>
          )}
        </>
      )
    })()}
  </div>

  <style>
    {`
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(-4px); }
        to { opacity: 1; transform: translateY(0); }
      }
      button, .fab, .enable-effect, .top-action-btn {
        outline: none;
        -webkit-tap-highlight-color: transparent;
      }
      button:focus, .fab:focus {
        outline: none;
      }
      /* Universal button hover/active effect */
      button:hover:not(:disabled), .enable-effect:hover {
        opacity: 0.8;
        transition: opacity 0.3s ease;
      }
      button:active:not(:disabled), .enable-effect:active {
        transform: scale(0.9);
        transition: transform 0.3s ease;
      }
      .fab {
        position: absolute;
        bottom: 24%;
        left: 50%;
        transform: translateX(-50%);
        width: 60px;
        height: 60px;
        background: var(--accent);
        color: var(--text);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(0,0,0,0.4);
        transition: background 0.3s ease, transform 0.2s ease, box-shadow 0.3s ease, opacity 0.3s ease;
      }
      .fab:hover { opacity: 0.80; }
      .fab:active {
        transform: translateX(-50%) scale(0.95);
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      }
    `}
  </style>

  {/* Floating Dial Button */}
  <div onClick={() => setSheetOpen(true)} className="fab">
    <Grid3X3 size={26} />
  </div>
</div>
) : (
  /* NEW ACTIVE CALL UI START */
  <div style={{
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2rem',
    padding: '2rem'
  }}>
    {/* Avatar Circle */}
    <div
  style={{
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    background: 'var(--accent-soft)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid var(--accent-soft)'
  }}
>
  {peerProfile?.avatar ? (
    <img
      src={peerProfile.avatar}
      alt={peerProfile.name}
  onError={(e) => {
    e.currentTarget.onerror = null // stop looping
    e.currentTarget.src = "https://cdn.vectorstock.com/i/thumbs/27/89/client-flat-icon-vector-15222789.jpg"
  }}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover'
      }}
    />
  ) : (
    <User size={64} color="var(--accent)" />
  )}
</div>

{/* Active Call Controls Overlay for Video */}
{callState === 'CONNECTED' && callType === 'video' && (
  <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 60, display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(0,0,0,0.4)', padding: '8px 12px', borderRadius: 12, color: '#fff' }}>
    {peerProfile?.avatar ? (
      <img src={peerProfile.avatar} alt={peerProfile.name} style={{ width: 40, height: 40, borderRadius: 20, objectFit: 'cover' }} />
    ) : <User size={40} />}
    <div style={{ fontSize: 14, fontWeight: 600 }}>{peerProfile?.name}</div>
  </div>
)}

    {/* Call Info */}
    <div style={{ textAlign: 'center' }}>
      <h2 style={{ fontSize: 24, fontWeight: 900, textTransform: 'uppercase', margin: 0 }}>
        {peerProfile?.name || targetId.slice(0, 8)}
      </h2>
      <p style={{
        color: 'var(--accent)',
        fontWeight: 900,
        textTransform: 'uppercase',
        fontSize: 12,
        marginTop: 8,
        letterSpacing: 2
      }}>
        {callState}
      </p>
    </div>

    {/* Call Action Buttons */}
    <div style={{ display: 'flex', gap: '1.5rem', marginTop: '2rem' }}>
      {callState === 'RINGING' ? (
        <>
          <button
            onClick={acceptCall}
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: '#22c55e',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}>
            <Phone size={30} color="white" />
          </button>
          <button
            onClick={() => {
    endCall()
  }}
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: '#ef4444',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}>
            <PhoneOff size={30} color="white" />
          </button>
        </>
      ) : (
        <>
          <button
            onClick={toggleMute}
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: isMuted ? '#ef4444' : '#1e293b',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 60
            }}>
            {isMuted ? <MicOff size={30} color="white" /> : <Mic size={30} color="white" />}
          </button>
          
          {callType === 'video' && (
            <button
              onClick={toggleCamera}
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: isCameraOff ? '#ef4444' : '#1e293b',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 60
              }}>
              {isCameraOff ? <VideoOff size={30} color="white" /> : <Video size={30} color="white" />}
            </button>
          )}

          <button
            onClick={() => endCall()}
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: '#ef4444',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 60
            }}>
            <PhoneOff size={30} color="white" />
          </button>
          <button
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: '#1e293b',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}>
            <Volume2 size={30} color="white" />
          </button>
        </>
      )}
    </div>
  </div>
  /* NEW ACTIVE CALL UI END */
)}

      {/* KEYPAD */}
      {sheetOpen && (
  <>
    <div 
      onClick={() => setSheetOpen(false)}
      style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }}
    />

    <div
      style={{
        position: 'absolute',
        width: isMobile ? "100%" : "400px",
        bottom: 0,
        left: isMobile ? 0 : "50%",
        transform: isMobile ? 'none' : 'translateX(-50%)',
        background: 'var(--card)',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: isMobile ? '20px 20px 120px' : '20px 20px 90px', // extra bottom padding for mobile
        zIndex: 100
      }}
    >
      {/* Top drag handle */}
      <div style={{ width: 40, height: 4, background: '#475569', borderRadius: 10, margin: '0 auto 20px' }} />

      {/* Display dialed number */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, height: 32 }}>
        <div style={{ width: 32 }} />
        <div style={{ flex: 1, textAlign: 'center', fontSize: 18, letterSpacing: 1, color: 'var(--text)', fontWeight: 800 }}>
          {dialedNumber || 'ENTER PHONE NUMBER'}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
    {/* Paste icon */}
    <div onClick={pasteUUID} style={{ cursor: 'pointer', color: 'var(--accent)' }} className="enable-effect">
      <ClipboardPaste size={16} />
    </div>

    {/* Backspace icon */}
    <div onClick={() => setDialedNumber(prev => prev.slice(0, -1))} style={{ cursor: 'pointer', color: 'var(--accent)' }} className="enable-effect">
      <Delete size={24} />
    </div>
  </div>
      </div>

      {/* Digits Grid */}
      <Keypad onDigit={addDigit} />

      {/* Bottom Call Actions */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'center', marginTop: 20 }}>
        {/* Start Call */}
          <button 
            onClick={() => startCall('audio')} 
            style={{
              width: 60,
              height: 60,
              background: '#22c55e',
              borderRadius: '50%',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <Phone size={32} color="#0f172a" />
          </button>

          {/* Start Video Call */}
          <button 
            onClick={() => startCall('video')} 
            style={{
              width: 60,
              height: 60,
              background: 'var(--accent)',
              borderRadius: '50%',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <Video size={32} color="#0f172a" />
          </button>
      </div>
    </div>
  </>
)}
    </div>
  )
}

function groupLogsByDay(logs: any[]) {
  const today: any[] = []
  const yesterday: any[] = []
  const older: any[] = []

  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const startOfYesterday = startOfToday - 86400000

  logs.forEach(log => {
    if (log.started_at >= startOfToday) {
      today.push(log)
    } else if (log.started_at >= startOfYesterday) {
      yesterday.push(log)
    } else {
      older.push(log)
    }
  })

  return { today, yesterday, older }
}

/* ===============================
   REUSABLE COMPONENTS
=============================== */
function Keypad({ onDigit }: { onDigit: (digit: string) => void }) {
  const keys = ["1","2","3","4","5","6","7","8","9","*","0","#"]
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 15, marginTop: 15 }}>
      {keys.map(k => (
        <button key={k} onClick={() => onDigit(k)} style={{ height: 60, fontSize: 24, borderRadius: 16, border: 'none', background: 'var(--bg)', color: 'var(--text)' }}>{k}</button>
      ))}
    </div>
  )
}
function TopActionButton({ icon, label, onClick, active = false }: { icon: any; label: string; onClick: () => void; active?: boolean }) {
  return (
    <div
      onClick={onClick}
      className="top-action-btn"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        cursor: 'pointer',
      }}
    >
      <div className="top-action-btn-inner">
        {icon}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 400 }}>
        {label}
      </div>

      <style jsx>{`
        .top-action-btn-inner {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: var(--accent);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text);
          box-shadow: 0 6px 16px rgba(0,0,0,0.3);
          transition: all 0.3s ease;
        }
        .top-action-btn-inner:hover {
          opacity: 0.8;
        }
        .top-action-btn-inner:active {
          transform: scale(0.9);
        }
      `}</style>
    </div>
  );
}

function IOSSwitch({ title, subtitle, enabled, onToggle }: { title: string, subtitle: string, enabled: boolean, onToggle: (val: boolean) => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{title}</div>
        <div style={{ fontSize: 12, color: 'var(--text)', marginTop: 2 }}>{subtitle}</div>
      </div>
      <div onClick={() => onToggle(!enabled)} style={{ width: 44, height: 24, background: enabled ? 'var(--accent)' : 'var(--accent-soft)', borderRadius: 20, position: 'relative', cursor: 'pointer' }}>
        <div style={{ width: 20, height: 20, background: '#fff', borderRadius: '50%', position: 'absolute', top: 2, left: enabled ? 22 : 2, transition: '0.2s' }} />
      </div>
    </div>
  )
}

function NetworkTypeSelector() {
  const [type, setType] = useState<'Internet' | 'Cellular'>('Internet');  // Default to 'internet'

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500 }}>Signal Type</div>
        <div style={{ fontSize: 12, color: 'var(--text)', marginTop: 2 }}>Choose preferred network</div>
      </div>
      <div style={{ display: 'flex', background: 'var(--accent-soft)', borderRadius: 10, padding: 3, width: 150 }}>
        {['Internet', 'Cellular'].map(option => (
          <div
            key={option}
            onClick={() => setType(option as 'Internet' | 'Cellular')}
            style={{
              flex: 1,
              textAlign: 'center',
              padding: '6px 0',
              borderRadius: 8,
              cursor: 'pointer',
              background: type === option ? 'var(--accent)' : 'transparent',
              color: type === option ? '#000' : 'var(--text)',
              fontSize: 11,
              fontWeight: 500,
              transition: 'all 0.3s ease',
            }}
          >
            {option}
          </div>
        ))}
      </div>
    </div>
  );
}

function CallItem({
  name,
  subtitle,
  accent,
  avatar,
  started_at,
  duration,
  status,
  call_type,
  isExpanded,
  onToggle,
  onCall,
  onVideoCall
}: {
  name: string
  subtitle: string
  accent: string
  avatar?: string
  started_at: number
  duration: number
  status: string
  call_type: string
  isExpanded: boolean
  onToggle: () => void
  onCall: () => void
  onVideoCall: () => void
}) {
  return (
    <div style={{ borderBottom: '1px solid rgba(51,65,85,0.4)' }}>
      <div 
        onClick={onToggle} 
        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', cursor: 'pointer' }}
      >
        <div
          style={{
            width: isExpanded ? 70 : 44,
            height: isExpanded ? 70 : 44,
            borderRadius: 14,
            overflow: 'hidden',
            background: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 600,
            color: accent
          }}
        >
          {avatar ? (
            <img
              src={avatar}
              alt={name.slice(0, 4).toUpperCase()}
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = "https://cdn.vectorstock.com/i/thumbs/27/89/client-flat-icon-vector-15222789.jpg"
              }}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            name.slice(0, 2).toUpperCase()
          )}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, color: 'var(--text)', transition: 'color 0.2s', fontWeight: isExpanded ? '700' : '100' }}>{name}</div>
          <div style={{ fontSize: 11, color: accent }}>{subtitle}</div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <div 
            onClick={(e) => {
              e.stopPropagation()
              onCall()
            }} 
            style={{ padding: 10, cursor: 'pointer' }}
          >
            <Phone size={18} color="#94a3b8" />
          </div>
          <div 
            onClick={(e) => {
              e.stopPropagation()
              onVideoCall()
            }} 
            style={{ padding: 10, cursor: 'pointer' }}
          >
            <Video size={18} color="#94a3b8" />
          </div>
        </div>
      </div>
	  
      {isExpanded && (
        <div style={{ 
          padding: '0 0 16px 56px', 
          fontSize: 12, 
          color: '#94a3b8',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          animation: 'fadeIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: accent }} />
            <span style={{ color: 'var(--text)', fontWeight: 600, textTransform: 'capitalize' }}>{status}</span>
			<span style={{ color: '#64748b', fontSize: 11 }}>
  • {call_type}
</span>
          </div>
          <div>Started at: {new Date(started_at).toLocaleTimeString()}</div>
          {duration > 0 && <div>Duration: {Math.floor(duration / 60)}m {duration % 60}s</div>}
          
          <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
            <button 
              onClick={(e) => { e.stopPropagation(); onCall(); }}
              style={{
                background: 'var(--accent-soft)',
                color: 'var(--text)',
                border: '1px solid var(--accent)',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Audio Call
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onVideoCall(); }}
              style={{
                background: 'var(--accent)',
                color: '#000',
                border: 'none',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Video Call
            </button>
          </div>
        </div>
      )}
    </div>
  )
}