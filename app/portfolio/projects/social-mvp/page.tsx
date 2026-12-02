'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from "next/link"
import { Mail, Lock, ArrowRight, MessageSquare, Sparkles, Eye, EyeOff, ShieldCheck, History, Zap, ChevronDown, Phone, Layout, CheckSquare, Heart, Shield } from 'lucide-react'

export default function Home() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [isSignUp, setIsSignUp] = useState(false)
    const [message, setMessage] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [checkingSession, setCheckingSession] = useState(true)
    const [agreeTerms, setAgreeTerms] = useState(false)
    const router = useRouter()
const [isMobile, setIsMobile] = useState(false)
    const featureRefs = useRef<(HTMLDivElement | null)[]>([])

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) (entry.target as HTMLElement).style.opacity = '1'
            })
        }, { threshold: 0.1 })
        featureRefs.current.forEach(ref => ref && observer.observe(ref))
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (session) {
                router.push('/portfolio/projects/social-mvp/dashboard')
            }
            setCheckingSession(false)
        }
        checkSession()
    }, [router])
useEffect(() => {
    const checkDevice = () => {
        setIsMobile(window.innerWidth < 768) // mobile breakpoint
    }

    checkDevice() // initial check
    window.addEventListener('resize', checkDevice)

    return () => window.removeEventListener('resize', checkDevice)
}, [])
    const isValidEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    }

    const mapAuthError = (error: any): string => {
        const msg = error?.message?.toLowerCase() || ''
        if (msg.includes('invalid login credentials')) return 'Invalid email or password'
        if (msg.includes('email not confirmed')) return 'Please confirm your email first'
        if (msg.includes('user already exists')) return 'Account already exists with this email'
        if (msg.includes('network') || msg.includes('timeout')) return 'Network error. Please check connection.'
        return 'Authentication failed. Please try again.'
    }

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        if (!isValidEmail(email)) {
            setMessage('Invalid email format')
            setLoading(false)
            return
        }

        if (password.length < 6 || password.length > 29) {
            setMessage('Password must be 6 to 29 characters')
            setLoading(false)
            return
        }

        try {
            if (isSignUp) {
                if (!agreeTerms) {
                    setMessage("You must agree to Terms and Privacy Policy")
                    setLoading(false)
                    return
                }

                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/portfolio/projects/social-mvp/auth/callback`,
                    }
                })
                if (error) throw error
                setMessage('Check your email for confirmation!')
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password })
                if (error) throw error
                router.push('/portfolio/projects/social-mvp/dashboard')
            }
        } catch (error: any) {
            setMessage(mapAuthError(error))
        } finally {
            setLoading(false)
        }
    }

    if (checkingSession) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#000000]">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
            </div>
        )
    }

    return (
        <div style={{
            backgroundColor: 'var(--bg)',
            minHeight: '100vh',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            {/* Main Login Area */}
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                padding: isMobile ? '1rem' : '4rem',
                position: 'relative',
                overflow: 'hidden',
                backgroundColor: 'var(--bg)'
            }}>
                {/* Background Gradient */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(120deg, rgba(230,80,220,1) 40%, rgba(90,70,240,1) 100%)',
                    pointerEvents: 'none',
                    zIndex: 0
                }} />

                {/* Decorative Blur */}
                <div style={{
                    position: 'absolute',
                    top: '20%',
                    left: '10%',
                    width: '40%',
                    height: '40%',
                    background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)',
                    filter: 'blur(120px)',
                    pointerEvents: 'none',
                    zIndex: 1,
                    opacity: 0.5
                }} />

                {/* Logo Section - Top Left */}
                <div style={{
                    position: 'absolute',
                    top: isMobile ? '1.5rem' : '5rem',
                    left: isMobile ? '1.5rem' : '6rem',
                    zIndex: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    transform: isMobile ? 'scale(0.85)' : 'none',
                    transformOrigin: 'top left'
                }}>
                    <div style={{
                        backgroundColor: 'var(--accent)',
                        width: '64px',
                        height: '64px',
                        borderRadius: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 10px 30px -10px var(--accent)',
                        marginBottom: '0rem',
                        marginLeft:  isMobile ? '2.25rem' : '6rem'
                    }}>
                        <Mail style={{ color: 'white' }} size={32} />
                    </div>
                    <h1 style={{
                        fontSize: isMobile ? '2.25rem' : '3rem',
                        fontWeight: '900',
                        color: '#FFFFFF',
                        letterSpacing: '-0.025em',
                        lineHeight: '1',
                        marginBottom: '0.5rem'
                    }}>
                        SOCIAL<span style={{ color: 'var(--accent)', fontStyle: 'italic', marginLeft: '4px' }}>MVP</span>
                    </h1>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        color: '#FFFFFF',
                        fontSize: '10px',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.3em',
                        marginLeft:  isMobile ? '1rem' : '2rem'
                    }}>
                        <Sparkles size={12} style={{ color: 'var(--accent)' }} />
                        Next-Gen Messaging
                    </div>
                </div>

                {/* Login Container - Middle Right */}
                <div style={{
                    width: isMobile ? 'calc(100% - 2rem)' : '100%',
                    maxWidth: isMobile ? '360px' : '440px',
                    backgroundColor: 'var(--card)',
                    border: '2px solid var(--card-border)',
                    borderRadius: '2.5rem',
                    padding: isMobile ? '1.75rem' : '3rem',
                    position: 'relative',
                    zIndex: 10,
                    overflow: 'hidden',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                    marginRight: isMobile ? '0.5rem' : '2rem',
                    marginTop: isMobile ? '2rem' : '8rem'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '4px',
                        background: 'linear-gradient(90deg, transparent, var(--accent), transparent)',
                        opacity: 0.5
                    }} />

                    <h2 style={{
                        fontSize: isMobile ? '1.25rem' : '1.5rem',
                        fontWeight: '700',
                        color: 'var(--text)',
                        marginBottom: '1.5rem',
                        textAlign: 'center',
                        letterSpacing: '-0.025em'
                    }}>
                        {isSignUp ? 'Create Identity' : 'Welcome Back'}
                    </h2>

                    <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '1.25rem' : '1.5rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ color: 'var(--text)', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', marginLeft: '4px' }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent)', zIndex: 20 }} size={18} />
                                <input
                                    type="email"
                                    required
                                    style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', color: 'var(--text)', borderRadius: '1.25rem', padding: '0.875rem 1rem 0.875rem 3.5rem', fontSize: '15px', outline: 'none' }}
                                    placeholder="your@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ color: 'var(--text)', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', marginLeft: '4px' }}>Secure Key</label>
                            <div style={{ position: 'relative' }}>
                                <Lock style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent)', zIndex: 20 }} size={18} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', color: 'var(--text)', borderRadius: '1.25rem', padding: '0.875rem 3.5rem 0.875rem 3.5rem', fontSize: '15px', outline: 'none' }}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ position: 'absolute', right: '1.25rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-soft)', cursor: 'pointer', zIndex: 20, padding: '4px' }}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {message && (
                            <div style={{ padding: '0.75rem', borderRadius: '1rem', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', border: '1px solid', backgroundColor: message.includes('email') ? 'rgba(34, 197, 94, 0.05)' : 'rgba(239, 68, 68, 0.05)', borderColor: message.includes('email') ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)', color: message.includes('email') ? '#4ade80' : '#f87171', textAlign: 'center' }}>
                                {message}
                            </div>
                        )}

                        {isSignUp && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '-8px' }}>
                                <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--accent)' }} />
                                <span style={{ fontSize: '11px', color: 'var(--text-soft)' }}>
                                    I agree to the <Link href="/portfolio/projects/social-mvp/terms" style={{ color: 'var(--accent)', fontWeight: 600 }}>Terms</Link> and <Link href="/portfolio/projects/social-mvp/privacy" style={{ color: 'var(--accent)', fontWeight: 600 }}>Privacy</Link>
                                </span>
                            </div>
                        )}

                        <button type="submit" className="enable-btn" disabled={loading} style={{
                            width: '100%', padding: '1.125rem', background: 'var(--accent)', color: 'white', fontWeight: '900', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.2em', border: 'none', borderRadius: '1.125rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', cursor: 'pointer', opacity: loading ? 0.7 : 1
                        }}>
                            {loading ? 'Processing...' : (isSignUp ? 'Initialize' : 'Enter')}
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </form>

                    <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--card-border)', textAlign: 'center' }}>
                        <button onClick={() => router.push(isSignUp ? '/portfolio/projects/social-mvp' : '/portfolio/projects/social-mvp/signup')} style={{ background: 'transparent', border: 'none', color: 'var(--text-soft)', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.15em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', margin: '0 auto' }}>
                            {isSignUp ? 'Existing user? Login' : "New user? Create identity"}
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent)', opacity: 0.5 }} />
                        </button>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className="bounce-anim" style={{
                    position: 'absolute',
                    bottom:  isMobile ? '2rem' : '1rem',
                    left:  isMobile ? '40%' : '44%',
                    transform: 'translateX(-50%)',
                    textAlign: 'center',
                    zIndex: 10,
                    opacity: 0.8
                }}>
                    <ChevronDown size={28} style={{ color: '#FFFFFF', margin: '0 auto' }} />
                    <p style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.3em', color: 'var(--text-soft)', marginTop: '8px' }}>Features</p>
                </div>
            </div>

<div style={{ position: 'relative' }}>
  {/* TOP SECTION */}
  <div style={{ background: isMobile ? 'linear-gradient(140deg, rgba(200,76,228,1) 0%, rgba(180,75,230,1) 16%, rgba(150,72,236,1) 36%, rgba(90,70,240,1) 100%)' : 'linear-gradient(120deg, rgba(230,80,220,1) 20%, rgba(90,70,240,1) 100%)', height: '70px',marginTop: '-10px' }} />

  {/* WAVE */}
  <div style={{
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    lineHeight: 0
  }}>
   <svg
  viewBox="0 0 1440 140"
  preserveAspectRatio="xMidYMid slice"
  style={{
    display: 'block',
    width: '100%',
    height: 'clamp(60px, 10vw, 120px)',
    marginBottom: '-1px'
  }}
>
  <path
    d="M0,90 C500,160 1000,20 1440,70 L1440,140 L0,140 Z"
    fill="var(--bg)"
  />
</svg>
  </div>
</div>

{/* NEXT SECTION */}
<div style={{ background: 'var(--bg)', padding: '6rem 2rem' }}>

            {/* Features Section */}
            <div style={{ padding: '6rem 2rem', maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: isMobile ? '2rem' : '3rem', fontWeight: '900', color: 'var(--text)', marginBottom: '1rem', letterSpacing: '-0.025em' }}>
                        Privacy Built-In. <span style={{ color: 'var(--accent)' }}>By Design.</span>
                    </h2>
                    <p style={{ color: 'var(--text-soft)', fontSize: '1.125rem' }}>Experience a social platform that respects your time and your data.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem' }}>
                    <div ref={el => { if (el) featureRefs.current[0] = el }} style={{ opacity: 0.8, transition: 'opacity 0.5s' }}>
                        <MessageSquare size={24} style={{ color: 'var(--accent)', marginBottom: '1.5rem' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)', marginBottom: '0.75rem' }}>Instant Chat</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-soft)', lineHeight: '1.6' }}>Ephemeral, private, and lightning-fast. Your messages are sent instantly and securely.</p>
                    </div>
                    <div ref={el => { if (el) featureRefs.current[1] = el }} style={{ opacity: 0.8, transition: 'opacity 0.5s' }}>
                        <Phone size={24} style={{ color: 'var(--accent)', marginBottom: '1.5rem' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)', marginBottom: '0.75rem' }}>HD Calls</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-soft)', lineHeight: '1.6' }}>Voice & Video with noise reduction and data-saver modes. Peer-to-peer for maximum privacy.</p>
                    </div>
                    <div ref={el => { if (el) featureRefs.current[2] = el }} style={{ opacity: 0.8, transition: 'opacity 0.5s' }}>
                        <CheckSquare size={24} style={{ color: 'var(--accent)', marginBottom: '1.5rem' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)', marginBottom: '0.75rem' }}>Local Tasks</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-soft)', lineHeight: '1.6' }}>Secure checklists and reminders stored only on your device. Your productivity is private.</p>
                    </div>
                    <div ref={el => { if (el) featureRefs.current[3] = el }} style={{ opacity: 0.8, transition: 'opacity 0.5s' }}>
                        <Layout size={24} style={{ color: 'var(--accent)', marginBottom: '1.5rem' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)', marginBottom: '0.75rem' }}>Safe Posts</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-soft)', lineHeight: '1.6' }}>Share stories and moments without tracking. See what others are doing in a clean environment.</p>
                    </div>
                    <div ref={el => { if (el) featureRefs.current[4] = el }} style={{ opacity: 0.8, transition: 'opacity 0.5s' }}>
                        <Heart size={24} style={{ color: 'var(--accent)', marginBottom: '1.5rem' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)', marginBottom: '0.75rem' }}>Digital Detox</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-soft)', lineHeight: '1.6' }}>Designed to be non-addictive. Mindful usage without algorithmic traps or endless scrolling.</p>
                    </div>
                    <div ref={el => { if (el) featureRefs.current[5] = el }} style={{ opacity: 0.8, transition: 'opacity 0.5s' }}>
                        <ShieldCheck size={24} style={{ color: 'var(--accent)', marginBottom: '1.5rem' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)', marginBottom: '0.75rem' }}>DPDPA Secure</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-soft)', lineHeight: '1.6' }}>Compliant with the latest data protection standards (DPDPA 2023). Private by design.</p>
                    </div>
                    <div ref={el => { if (el) featureRefs.current[6] = el }} style={{ opacity: 0.8, transition: 'opacity 0.5s' }}>
                        <Zap size={24} style={{ color: 'var(--accent)', marginBottom: '1.5rem' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)', marginBottom: '0.75rem' }}>Ephemeral</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-soft)', lineHeight: '1.6' }}>Messages deleted from servers immediately after being seen. No digital footprint left behind.</p>
                    </div>
                    <div ref={el => { if (el) featureRefs.current[7] = el }} style={{ opacity: 0.8, transition: 'opacity 0.5s' }}>
                        <History size={24} style={{ color: 'var(--accent)', marginBottom: '1.5rem' }} />
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)', marginBottom: '0.75rem' }}>Local History</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-soft)', lineHeight: '1.6' }}>Your chat history stays in your browser's IndexedDB. Your memory is yours alone.</p>
                    </div>
                </div>
            </div>

            {/* FAQ Section */}
            <div style={{ padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto', borderTop: '1px solid var(--card-border)' }}>
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--text)', marginBottom: '1rem', letterSpacing: '-0.025em' }}>
                        Questions? <span style={{ color: 'var(--accent)' }}>We've got answers.</span>
                    </h2>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--card-border)' }}>
                        <h4 style={{ color: 'var(--text)', fontSize: '1.125rem', fontWeight: '700', marginBottom: '1rem' }}>How to sign up?</h4>
                        <p style={{ color: 'var(--text-soft)', fontSize: '14px', lineHeight: '1.6' }}>Simply enter your email and a secure key above. We'll send a confirmation link to your inbox to keep your identity safe. No phone number or social profile required!</p>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--card-border)' }}>
                        <h4 style={{ color: 'var(--text)', fontSize: '1.125rem', fontWeight: '700', marginBottom: '1rem' }}>Are internet calls free?</h4>
                        <p style={{ color: 'var(--text-soft)', fontSize: '14px', lineHeight: '1.6' }}>Absolutely. All voice and video calls use peer-to-peer technology, which means they are completely free and never pass through our servers, ensuring maximum privacy.</p>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--card-border)' }}>
                        <h4 style={{ color: 'var(--text)', fontSize: '1.125rem', fontWeight: '700', marginBottom: '1rem' }}>How my privacy is protected?</h4>
                        <p style={{ color: 'var(--text-soft)', fontSize: '14px', lineHeight: '1.6' }}>Your data belongs to you. Messages are ephemeral and deleted from our servers immediately after delivery. Your chat history is stored only in your browser's local database (IndexedDB).</p>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--card-border)' }}>
                        <h4 style={{ color: 'var(--text)', fontSize: '1.125rem', fontWeight: '700', marginBottom: '1rem' }}>How to use this website for digital detox?</h4>
                        <p style={{ color: 'var(--text-soft)', fontSize: '14px', lineHeight: '1.6' }}>Social MVP is built to be a utility, not a trap. Use it for intentional communication without the distraction of algorithmic feeds, endless scrolling, or intrusive notifications.</p>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--card-border)' }}>
                        <h4 style={{ color: 'var(--text)', fontSize: '1.125rem', fontWeight: '700', marginBottom: '1rem' }}>Why Social MVP is non-addictive by nature?</h4>
                        <p style={{ color: 'var(--text-soft)', fontSize: '14px', lineHeight: '1.6' }}>We've removed the "dark patterns" that keep you hooked. There are no like counts, no infinite feeds, and no engagement-driven notifications—just pure human connection when you need it.</p>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--card-border)' }}>
                        <h4 style={{ color: 'var(--text)', fontSize: '1.125rem', fontWeight: '700', marginBottom: '1rem' }}>Will it benefit my digital wellbeing?</h4>
                        <p style={{ color: 'var(--text-soft)', fontSize: '14px', lineHeight: '1.6' }}>Yes. By giving you back control over your attention and data, Social MVP helps reduce the anxiety and fatigue often associated with traditional social media platforms.</p>
                    </div>
                </div>
            </div>
			</div>
<div style={{ background: 'var(--bg)', color: 'var(--text)', textAlign: 'center' }}>
Copyright @ Social MVP. All Rights Reserved {isMobile && <br />}By Prasad Jatkar 2026
</div>
            <style jsx>{`
                .enable-btn {
                    box-shadow: 0 4px 12px rgba(0,0,0,0.5);
					transition: all 0.3s ease;
                }
                .enable-btn:hover {
                    opacity: 0.9 !important;
                }
                .enable-btn:active {
                    transform: scale(0.98);
                    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
                }
                @keyframes bounce {
                    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
                    40% { transform: translateY(-10px); }
                    60% { transform: translateY(-5px); }
                }
                .bounce-anim {
                    animation: bounce 2s infinite;
                }
            `}</style>
        </div>
    )
}