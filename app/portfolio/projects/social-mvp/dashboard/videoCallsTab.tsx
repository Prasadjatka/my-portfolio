'use client'

import React, { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Trash2, Ban, Settings, Phone, Users, Grid3X3, Delete, PhoneOff, Mic, MicOff, Video, VideoOff, Volume2, User, ClipboardPaste } from 'lucide-react'

type CallState = 'IDLE' | 'DIALING' | 'RINGING' | 'CONNECTED'

export default function VideoCallsTab({ isMobile, user }: { isMobile: boolean, user: any }) {
  const [bannerExpanded, setBannerExpanded] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [dialedNumber, setDialedNumber] = useState('')
  const [callState, setCallState] = useState<CallState>('IDLE')
  const [isMuted, setIsMuted] = useState(false)
  const [isCameraOff, setIsCameraOff] = useState(false)
  const [targetId, setTargetId] = useState<string>('')
  const [logs, setLogs] = useState<any[]>([])
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null)

  // Settings
  const [dataSaver, setDataSaver] = useState(false)
  const [echoCancellation, setEchoCancellation] = useState(true)

  useEffect(() => {
    setDataSaver(localStorage.getItem('data_saver') === 'true')
    setEchoCancellation(localStorage.getItem('echo_cancellation') !== 'false') // default true
  }, [])
useEffect(() => {
  console.log('VideoCallsTab mounted, user:', user)
}, [])
  const [peerProfile, setPeerProfile] = useState<{ id: string; name: string; avatar?: string } | null>(null)

  const [networkBars, setNetworkBars] = useState([true, true, true, true])
  useEffect(() => {
    if (!isMobile) return;
    const updateNetwork = () => {
      const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection
      if (!conn) return
      let bars = [false, false, false, false]
      switch (conn.effectiveType) {
        case 'slow-2g': bars = [true, false, false, false]; break
        case '2g': bars = [true, true, false, false]; break
        case '3g': bars = [true, true, true, false]; break
        case '4g': bars = [true, true, true, true]; break
        default: bars = [true, true, true, true]; break
      }
      setNetworkBars(bars)
    }
    updateNetwork()
    const conn = (navigator as any).connection
    if (conn && conn.addEventListener) conn.addEventListener('change', updateNetwork)
    return () => { if (conn && conn.removeEventListener) conn.removeEventListener('change', updateNetwork) }
  }, [])

  useEffect(() => { loadLogs() }, [])

  useEffect(() => {
    const handleBeforeUnload = () => { if (callState !== 'IDLE') endCall() }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [callState])

  /* ===============================
       WEBRTC / SIGNALING
  =============================== */
  const channel = useRef<any>(null)
  const pc = useRef<RTCPeerConnection | null>(null)
  const pendingCandidates = useRef<RTCIceCandidate[]>([])
  const localVideo = useRef<HTMLVideoElement>(null)
  const remoteVideo = useRef<HTMLVideoElement>(null)
  const peerId = useRef<string | null>(null)
  const activeOfferRef = useRef<RTCSessionDescriptionInit | null>(null)
  const ringTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const callSessionRef = useRef<{ started_at: number | null; direction: "incoming" | "outgoing" | null; wasConnected: boolean }>({ started_at: null, direction: null, wasConnected: false })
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

  /* ===============================
       UTILS
  =============================== */
  const pasteUUID = async () => {
    const text = await navigator.clipboard.readText()
    const digitsOnly = text.replace(/\D/g, '')
    if (digitsOnly) setDialedNumber(digitsOnly)
    else alert('Clipboard does not contain a valid phone number')
  }
  const addDigit = (digit: string) => setDialedNumber(prev => prev + digit)

  function send(msg: any) {
  const targetChannel = supabase.channel(`call-signals-${msg.to}`)

  targetChannel.send({
    type: "broadcast",
    event: "signal",
    payload: msg
  })
}

  /* ===============================
       PEER CONNECTION
  =============================== */
  
  async function createPeer() {
  console.log("🔥 createPeer called")

  pc.current = new RTCPeerConnection(iceServers)

  console.log("🆕 RTCPeerConnection created")

  // 🧊 ICE candidates
  pc.current.onicecandidate = (event) => {
    if (event.candidate) {
      console.log("🧊 ICE candidate generated:", event.candidate)

      send({
        type: "ice",
        candidate: event.candidate,
        to: peerId.current,
        from: user.id
      })
    } else {
      console.log("🧊 ICE gathering complete")
    }
  }

  // 📡 Remote track received
  pc.current.ontrack = (event) => {
  console.log("📡 ontrack fired")
  console.log("📡 Track kind:", event.track.kind)

  if (!remoteVideo.current) {
    console.warn("⚠️ remoteVideo ref is null")
    return
  }

  // ✅ Get existing stream or create new one
  let stream = remoteVideo.current.srcObject as MediaStream

  if (!stream) {
    console.log("🆕 Creating new MediaStream for remote video")

    stream = new MediaStream()
    remoteVideo.current.srcObject = stream

    remoteVideo.current.onloadedmetadata = () => {
      console.log("▶️ Remote video metadata loaded")

      remoteVideo.current?.play().catch(err => {
        console.error("❌ Remote video play failed:", err)
      })
    }
  }

  // ✅ Add track instead of replacing stream
  console.log("➕ Adding track to remote stream:", event.track.kind)
  stream.addTrack(event.track)
}

  try {
    // 🎥 Get media
    console.log("🎥 Requesting media (audio + video)...")

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation },
      video: true
    })

    console.log("✅ Got media stream:", stream)
    console.log("🎥 Track count:", stream.getTracks().length)

    stream.getTracks().forEach(track => {
      console.log("🎧 Track:", {
        kind: track.kind,
        id: track.id,
        enabled: track.enabled,
        readyState: track.readyState
      })
    })

    // 🎬 Local video setup
    if (localVideo.current) {
      console.log("🎬 Setting local video stream")

      localVideo.current.srcObject = stream
      localVideo.current.style.display = 'block'

      localVideo.current.onloadedmetadata = () => {
        console.log("▶️ Local video metadata loaded")

        localVideo.current?.play().catch(err => {
          console.error("❌ Local video play failed:", err)
        })
      }
    } else {
      console.warn("⚠️ localVideo ref is null")
    }

    // ➕ Add tracks to peer
    stream.getTracks().forEach(track => {
      console.log("➡️ Adding track to peer:", track.kind)

      const sender = pc.current!.addTrack(track, stream)

      console.log("✅ Track added:", track.kind, sender)

      // 📉 Data saver
      if (dataSaver && track.kind === 'video') {
        console.log("📉 Applying data saver to video")

        const params = sender.getParameters()
        if (!params.encodings) params.encodings = [{}]

        params.encodings[0].maxBitrate = 50000

        sender.setParameters(params).catch(err =>
          console.error("❌ Bitrate set error:", err)
        )
      }
    })

  } catch (err) {
    console.error("❌ getUserMedia FAILED:", err)
  }

  // 🔗 Connection state
  pc.current.onconnectionstatechange = () => {
    if (!pc.current) return

    console.log("🔗 Connection state changed:", pc.current.connectionState)

    if (
      pc.current.connectionState === 'disconnected' ||
      pc.current.connectionState === 'failed' ||
      pc.current.connectionState === 'closed'
    ) {
      console.warn("📴 Connection ended → calling endCall()")
      endCall()
    }
  }

  // 🌐 ICE connection state
  pc.current.oniceconnectionstatechange = () => {
    console.log("🌐 ICE connection state:", pc.current?.iceConnectionState)
  }

  // 📡 Signaling state
  pc.current.onsignalingstatechange = () => {
    console.log("📡 Signaling state:", pc.current?.signalingState)
  }
}
  
  async function acceptCall() {
  console.log("📞 acceptCall triggered")

  if (!peerId.current) {
    console.warn("❌ peerId is missing")
    return
  }

  if (!activeOfferRef.current) {
    console.warn("❌ No active offer")
    return
  }

  try {
    console.log("🚀 Creating peer...")
    await createPeer()

    console.log("📥 Setting remote description (offer)...")
    await pc.current!.setRemoteDescription(activeOfferRef.current)

    console.log("🧊 Adding pending ICE candidates:", pendingCandidates.current.length)
    for (const c of pendingCandidates.current) {
      await pc.current!.addIceCandidate(c)
    }
    pendingCandidates.current = []

    console.log("📤 Creating answer...")
    const answer = await pc.current!.createAnswer()

    console.log("📤 Setting local description (answer)...")
    await pc.current!.setLocalDescription(answer)

    console.log("📡 Sending answer to:", peerId.current)
    send({
      type: "answer",
      answer,
      to: peerId.current,
      from: user.id
    })

    setCallState("CONNECTED")
    callSessionRef.current.wasConnected = true
    activeOfferRef.current = null

    console.log("✅ Call connected (receiver side)")

  } catch (err) {
    console.error("❌ acceptCall failed:", err)
    endCall()
  }
}

  async function startCall() {
  console.log("📞 startCall triggered")

  if (!dialedNumber) {
    console.warn("❌ No dialed number")
    return
  }

  try {
    console.log("📱 Dialed number:", dialedNumber)
    console.log("👤 Current user ID:", user?.id)

    setSheetOpen(false)

    const { data, error } = await supabase
      .from('profiles')
      .select('id, phone')
      .eq('phone', dialedNumber)
      .single()

    console.log("📡 Supabase response:", { data, error })

    if (error || !data) {
      console.error("❌ User lookup failed:", error)
      alert('User not found')
      return
    }

    const targetUUID = data.id

    console.log("🎯 Target UUID from DB:", targetUUID)
    console.log("🔍 Is target same as current user?", targetUUID === user.id)

    // 🚨 CRITICAL CHECK
    if (targetUUID === user.id) {
      console.error("🚨 You are calling yourself!")

      alert("You cannot call yourself")

      return
    }

    peerId.current = targetUUID
    setTargetId(targetUUID)

    console.log("📌 peerId.current set to:", peerId.current)

    setCallState('DIALING')
    console.log("📞 Call state set to DIALING")

    loadPeerProfile(targetUUID)
    console.log("👤 Loading peer profile for:", targetUUID)

    callSessionRef.current = {
      started_at: Date.now(),
      direction: "outgoing",
      wasConnected: false
    }

    console.log("🧠 Call session initialized:", callSessionRef.current)

    console.log("🚀 Creating peer...")
    await createPeer()

    console.log("📨 Creating offer...")
    const offer = await pc.current!.createOffer()

    console.log("📨 Setting local description...")
    await pc.current!.setLocalDescription(offer)

    console.log("📤 Sending offer:", {
      to: targetUUID,
      from: user.id
    })

    send({
      type: 'offer',
      offer,
      to: targetUUID,
      from: user.id
    })

    ringTimeoutRef.current = setTimeout(() => {
      console.log("⏰ Ring timeout triggered. Current state:", callState)

      if (callState === 'DIALING') {
        console.warn("📴 Call not answered, ending")
        endCall()
        alert('Call not answered')
      }
    }, 30000)

  } catch (err) {
    console.error("❌ startCall error:", err)
    alert('Error initiating call')
  }
}

  function endCall() {
    if (pc.current) { pc.current.close(); pc.current = null }

    if (peerId.current) send({ type: "hangup", from: user.id, to: peerId.current })

    if (peerId.current && callSessionRef.current.started_at && callSessionRef.current.direction) {
      const ended_at = Date.now()
      const started_at = callSessionRef.current.started_at
      const duration = callSessionRef.current.wasConnected ? Math.floor((ended_at - started_at) / 1000) : 0
      let status: "answered" | "missed" | "declined"
      if (callSessionRef.current.wasConnected) status = "answered"
      else status = callSessionRef.current.direction === "outgoing" ? "missed" : "declined"

      addCallLog({
        caller_id: callSessionRef.current.direction === "outgoing" ? user.id : peerId.current,
        callee_id: callSessionRef.current.direction === "outgoing" ? peerId.current : user.id,
        status, started_at, ended_at, duration
      })
    }

    callSessionRef.current = { started_at: null, direction: null, wasConnected: false }
    setCallState("IDLE"); setTargetId(""); peerId.current = null; setPeerProfile(null)
    if (ringTimeoutRef.current) { clearTimeout(ringTimeoutRef.current); ringTimeoutRef.current = null }
  }

  function toggleMute() {
    const stream = localVideo.current?.srcObject as MediaStream
    if (!stream) return
    const track = stream.getAudioTracks()[0]
    track.enabled = !track.enabled
    setIsMuted(!track.enabled)
  }

  function toggleCamera() {
    const stream = localVideo.current?.srcObject as MediaStream
    if (!stream) return
    const track = stream.getVideoTracks()[0]
    track.enabled = !track.enabled
    setIsCameraOff(!track.enabled)
  }

  async function loadLogs() {
    if (!user) return
    const { data: supabaseLogs, error } = await supabase.from("call_logs").select("*").or(`caller_id.eq.${user.id},callee_id.eq.${user.id}`).order('start_time', { ascending: false }).limit(50)
    if (error) { const stored = JSON.parse(localStorage.getItem("call_logs") || "[]"); processLogs(stored); return }
    processLogs(supabaseLogs)
  }

  async function processLogs(rawLogs: any[]) {
    if (!rawLogs.length) { setLogs([]); return }
    const peerIds = Array.from(new Set(rawLogs.map(l => l.caller_id === user.id ? l.callee_id : l.caller_id)))
    const { data: profiles } = await supabase.from("profiles").select("id, display_name, avatar_url, phone").in("id", peerIds)
    const profileMap: any = {}; profiles?.forEach(p => profileMap[p.id] = p)
    const merged = rawLogs.map(log => {
      const isOutgoing = log.caller_id === user.id
      const peer_id = isOutgoing ? log.callee_id : log.caller_id
      const profile = profileMap[peer_id]
      return { id: peer_id, name: profile?.display_name || "Unknown", phone: profile?.phone || '', avatar: profile?.avatar_url, direction: isOutgoing ? "outgoing" : "incoming", status: log.status, started_at: log.start_time ? new Date(log.start_time).getTime() : log.started_at, duration: log.duration }
    })
    setLogs(merged)
  }

  async function loadPeerProfile(peerId: string) {
    const { data, error } = await supabase.from("profiles").select("id, display_name, avatar_url, phone").eq("id", peerId).single()
    if (error) { setPeerProfile({ id: peerId, name: peerId.slice(0, 8), avatar: undefined }); return }
    setPeerProfile({ id: data.id, name: data.display_name || data.id.slice(0, 8), avatar: data.avatar_url })
  }

  /* ===============================
       SUPABASE SIGNALING
  =============================== */
  useEffect(() => {
    if (!user) return
  if (channel.current) {
    channel.current.unsubscribe()
  }
    channel.current = supabase.channel(`call-signals-${user.id}`)
    channel.current.on("broadcast", { event: "signal" }, async (payload: any) => {
      const msg = payload.payload
    console.log("📩 RECEIVED SIGNAL:", msg)
      if (msg.to !== user.id) return
      if (msg.type === "offer") {
  console.log("📞 Incoming offer from:", msg.from)

  peerId.current = msg.from
  setTargetId(msg.from)
  setCallState("RINGING")
  activeOfferRef.current = msg.offer

  console.log("📦 Stored offer:", msg.offer)

  loadPeerProfile(msg.from)

  callSessionRef.current = {
    started_at: Date.now(),
    direction: "incoming",
    wasConnected: false
  }

  // 🚀 AUTO ACCEPT (for debugging)
  console.log("🔥 Auto-calling acceptCall()...")
  await acceptCall()
}
      else if (msg.type === "answer") { await pc.current!.setRemoteDescription(msg.answer); setCallState("CONNECTED"); callSessionRef.current.wasConnected = true; if (ringTimeoutRef.current) { clearTimeout(ringTimeoutRef.current); ringTimeoutRef.current = null } }
      else if (msg.type === "ice") { if (!pc.current?.remoteDescription) { pendingCandidates.current.push(msg.candidate); return } try { await pc.current!.addIceCandidate(msg.candidate) } catch (e) { console.log(e) } }
      else if (msg.type === "hangup") { if (msg.from !== user.id) endCall() }
    }).subscribe((status: string) => {
  console.log("📡 CALLS channel status:", status)
})
    return () => { channel.current?.unsubscribe() }
  }, [user])

async function addCallLog({
  caller_id,
  callee_id,
  status,
  started_at,
  ended_at,
  duration
}: {
  caller_id: string
  callee_id: string
  status: "answered" | "missed" | "declined"
  started_at: number
  ended_at: number
  duration: number
}) {
  // 1. Save to Supabase (ONLY IF CALLER)
  if (user.id === caller_id) {
    const { error } = await supabase
      .from("call_logs")
      .insert({
        caller_id,
        callee_id,
        status,
        start_time: new Date(started_at).toISOString(),
        end_time: new Date(ended_at).toISOString(),
        duration,
        type: 'video' // mark as video call
      })

    if (error) {
      console.error("Error saving video call log to Supabase:", error)
    }
  }

  // 2. Local Fallback (keep latest 30)
  const existing = JSON.parse(localStorage.getItem("call_logs") || "[]")
  const newLog = {
    caller_id,
    callee_id,
    status,
    started_at,
    ended_at,
    duration,
    call_type: 'video',
    peer_id: caller_id === user.id ? callee_id : caller_id,
    direction: caller_id === user.id ? "outgoing" : "incoming"
  }
  const updated = [newLog, ...existing].slice(0, 30)
  localStorage.setItem("call_logs", JSON.stringify(updated))
  
  // Refresh logs list
  loadLogs()
}

  /* ===============================
       UI
  =============================== */
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg)', color: "var(--text)", position: 'relative', overflow: 'hidden' }}>
      {/* VIDEO ELEMENTS */}
      {/* VIDEO ELEMENTS */}
<video
  ref={localVideo}
  autoPlay
  muted
  playsInline
  style={{
    display: callState !== 'IDLE' ? 'block' : 'none',
    width: 150,
    height: 200,
    position: 'absolute',
    bottom: 100,
    right: 20,
    zIndex: 10,
    borderRadius: 8,
    border: '2px solid var(--accent)',
    backgroundColor: '#000'
  }}
/>

<video
  ref={remoteVideo}
  autoPlay
  playsInline
  style={{
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    backgroundColor: '#000'
  }}
/>

{/* ===============================
   Idle / Active Call UI
=============================== */}
{callState === 'IDLE' ? (
  <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', paddingBottom: 120 }}>
    {/* Placeholder */}
    <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#64748b', fontSize: 14 }}>
      No active call
    </div>

    {/* FAB */}
    <div
      onClick={() => setSheetOpen(true)}
      style={{
        position: 'absolute',
        bottom: 20,
        right: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'var(--accent)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        cursor: 'pointer'
      }}
    >
      <Grid3X3 size={26} color="#fff" />
    </div>

    {/* Dial Sheet */}
    {sheetOpen && (
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        background: 'var(--bg)',
        padding: 20,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        zIndex: 50,
      }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <input
            value={dialedNumber}
            onChange={(e) => setDialedNumber(e.target.value)}
            placeholder="Enter phone / UUID"
            style={{ flex: 1, padding: 8, fontSize: 16, borderRadius: 8, border: '1px solid #ccc' }}
          />
          <button onClick={pasteUUID} style={{ padding: 8 }}>Paste</button>
        </div>
        {/* Keypad */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {['1','2','3','4','5','6','7','8','9','*','0','#'].map(d => (
            <button key={d} onClick={() => addDigit(d)} style={{ padding: 16, fontSize: 18, borderRadius: 8, background: '#1e293b', color: '#fff' }}>{d}</button>
          ))}
        </div>
        <button
          onClick={() => { startCall(); setSheetOpen(false) }}
          style={{ marginTop: 16, width: '100%', padding: 12, borderRadius: 8, background: 'var(--accent)', color: '#fff', fontWeight: 600 }}
        >
          Call
        </button>
      </div>
    )}
  </div>
) : (
  // ACTIVE: existing call UI
  <div style={{
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 60,
    pointerEvents: 'auto'
  }}>
    {/* Buttons Row */}
    <div style={{ display: 'flex', gap: '1.5rem', pointerEvents: 'auto' }}>
      {/* Toggle Mic */}
      <button onClick={toggleMute} style={{ width: 64, height: 64, borderRadius: '50%', background: isMuted ? '#ef4444' : '#1e293b', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        {isMuted ? <MicOff size={30} color="white" /> : <Mic size={30} color="white" />}
      </button>
      {/* Toggle Camera */}
      <button onClick={toggleCamera} style={{ width: 64, height: 64, borderRadius: '50%', background: isCameraOff ? '#ef4444' : '#1e293b', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        {isCameraOff ? <VideoOff size={30} color="white" /> : <Video size={30} color="white" />}
      </button>
      {/* Hangup */}
      <button onClick={endCall} style={{ width: 64, height: 64, borderRadius: '50%', background: '#ef4444', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        <PhoneOff size={30} color="white" />
      </button>
    </div>

    {/* Optional: Peer Info Overlay */}
    {peerProfile && (
      <div style={{ position: 'absolute', top: 20, left: 20, display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(0,0,0,0.4)', padding: '8px 12px', borderRadius: 12, color: '#fff' }}>
        {peerProfile.avatar ? (
          <img src={peerProfile.avatar} alt={peerProfile.name} style={{ width: 40, height: 40, borderRadius: 20, objectFit: 'cover' }} />
        ) : <User size={40} />}
        <div style={{ fontSize: 14, fontWeight: 600 }}>{peerProfile.name}</div>
      </div>
    )}

    {/* Network Bars */}
    <div style={{ position: 'absolute', top: 20, right: 20, display: 'flex', alignItems: 'flex-end', gap: 2 }}>
      {[4, 8, 12, 16].map((h, i) => (
        <div key={i} style={{ width: 3, height: h, borderRadius: 2, background: networkBars[i] ? '#4ade80' : '#334155' }} />
      ))}
    </div>
  </div>
)}

    
    </div>
  )
}