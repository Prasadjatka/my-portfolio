'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from "next/link"
import { Mail, Lock, ArrowRight, MessageSquare, Sparkles, Eye, EyeOff, ShieldCheck, History, Zap, ChevronDown, Phone, Layout, CheckSquare, Heart, Shield, KeyRound, X } from 'lucide-react'

export default function Home() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [isSignUp, setIsSignUp] = useState(false)
    const [message, setMessage] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [checkingSession, setCheckingSession] = useState(true)
    const [isRedirecting, setIsRedirecting] = useState(false)
    const [agreeTerms, setAgreeTerms] = useState(false)
    const router = useRouter()
const [isMobile, setIsMobile] = useState(false)
    const featureRefs = useRef<(HTMLDivElement | null)[]>([])

    // Forgot Password state
    const [showForgotModal, setShowForgotModal] = useState(false)
    const [forgotStage, setForgotStage] = useState<1 | 2 | 3>(1)
    const [forgotUserId, setForgotUserId] = useState('')
    const [forgotPhone, setForgotPhone] = useState('')
    const [forgotOtp, setForgotOtp] = useState('')
    const [forgotNewPassword, setForgotNewPassword] = useState('')
    const [forgotConfirmPassword, setForgotConfirmPassword] = useState('')
    const [showForgotPassword, setShowForgotPassword] = useState(false)
    const [forgotMatchedUuid, setForgotMatchedUuid] = useState<string | null>(null)
    const [forgotLoading, setForgotLoading] = useState(false)
    const [forgotError, setForgotError] = useState('')
    const [forgotSuccess, setForgotSuccess] = useState('')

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
                setIsRedirecting(true)
                router.replace('/portfolio/projects/social-mvp/dashboard')
            } else {
                setIsRedirecting(false)
            }
            setCheckingSession(false)
        }
        checkSession()

        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!session) setIsRedirecting(false)
        })
        const handlePageShow = () => setIsRedirecting(false)
        window.addEventListener('pageshow', handlePageShow)
        return () => {
            authListener.subscription.unsubscribe()
            window.removeEventListener('pageshow', handlePageShow)
        }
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

    const generateExpectedOtp = (phoneNumber: string): string => {
        const today = new Date()
        const tomorrow = new Date(today)
        tomorrow.setDate(today.getDate() + 1)

        const part1 = String(tomorrow.getDate()).padStart(2, '0').replace(/0/g, '9')
        const nextMonth = ((today.getMonth() + 1) % 12) + 1
        const part2 = String(nextMonth).padStart(2, '0').replace(/0/g, '8')

        const digits = phoneNumber.trim()
        const lastTwoSum = Number(digits[digits.length - 2]) + Number(digits[digits.length - 1])
        const part3 = String(lastTwoSum).padStart(2, '0').replace(/0/g, '7')

        return `${part1}${part2}${part3}`
    }

    const openForgotModal = () => {
        setShowForgotModal(true)
        setForgotStage(1)
        setForgotUserId('')
        setForgotPhone('')
        setForgotOtp('')
        setForgotNewPassword('')
        setForgotConfirmPassword('')
        setForgotMatchedUuid(null)
        setForgotError('')
        setForgotSuccess('')
    }

    const handleForgotVerifyIdentity = async (e: React.FormEvent) => {
        e.preventDefault()
        setForgotError('')
        setForgotSuccess('')

        const trimmedUserId = forgotUserId.trim()
        const trimmedPhone = forgotPhone.trim()

        if (!trimmedUserId) {
            setForgotError('User ID is required')
            return
        }
        if (!/^[6-9]\d{8,9}$/.test(trimmedPhone)) {
            setForgotError('Mobile number must be 9 or 10 digits, starting with 6-9')
            return
        }

        setForgotLoading(true)
        try {
            const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmedUserId)
            let query = supabase
                .from('profiles')
                .select('id, username, phone')
                .eq('phone', trimmedPhone)

            query = isUuid
                ? query.eq('id', trimmedUserId)
                : query.ilike('username', trimmedUserId)

            const { data: profile, error } = await query.maybeSingle()

            if (error || !profile) {
                setForgotError('No account found with this User ID and mobile number')
                return
            }

            setForgotMatchedUuid(profile.id)
            setForgotStage(2)
        } catch {
            setForgotError('Failed to verify account. Please try again.')
        } finally {
            setForgotLoading(false)
        }
    }

    const handleForgotVerifyOtp = (e: React.FormEvent) => {
        e.preventDefault()
        setForgotError('')

        const cleanedOtp = forgotOtp.trim()
        const expectedOtp = generateExpectedOtp(forgotPhone)
        if (!/^\d{6}$/.test(cleanedOtp) || cleanedOtp !== expectedOtp) {
            setForgotError('Invalid OTP. Please enter the correct 6-digit OTP.')
            return
        }

        setForgotStage(3)
    }

    const handleForgotResetPassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setForgotError('')
        setForgotSuccess('')

        if (forgotNewPassword.length < 6 || forgotNewPassword.length > 29) {
            setForgotError('Password must be 6 to 29 characters')
            return
        }
        if (forgotNewPassword !== forgotConfirmPassword) {
            setForgotError('Passwords do not match')
            return
        }
        if (!forgotMatchedUuid) {
            setForgotError('Session expired. Please start over.')
            setForgotStage(1)
            return
        }

        setForgotLoading(true)
        try {
            const { error } = await supabase.rpc('reset_password_by_identity', {
                p_user_id: forgotMatchedUuid,
                p_phone: forgotPhone.trim(),
                p_new_password: forgotNewPassword,
            })

            if (error) {
                setForgotError(error.message || 'Failed to reset password')
                return
            }

            setForgotSuccess('Password reset successfully! You can now log in.')
            setTimeout(() => {
                setShowForgotModal(false)
            }, 1500)
        } catch {
            setForgotError('Unexpected error resetting password')
        } finally {
            setForgotLoading(false)
        }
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
                setIsRedirecting(true)
                router.replace('/portfolio/projects/social-mvp/dashboard')
            }
        } catch (error: any) {
            setMessage(mapAuthError(error))
        } finally {
            setLoading(false)
        }
    }

    if (isRedirecting) {
        return (
            <div
                role="status"
                aria-live="polite"
                style={{
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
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
                    backgroundColor: 'var(--accent, #3b82f6)',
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
                    SOCIAL<span style={{ color: 'var(--accent, #3b82f6)', fontStyle: 'italic', marginLeft: '4px' }}>MVP</span>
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
                    <Sparkles size={13} style={{ color: 'var(--accent, #3b82f6)' }} />
                    Entering your workspace...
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
                        animation: 'smvpSplashSlide 1.15s ease-in-out infinite',
                    }} />
                </div>
                <style>{`@keyframes smvpSplashSlide { 0% { transform: translateX(-110%); } 100% { transform: translateX(240%); } }`}</style>
            </div>
        )
    }

    if (checkingSession) {
        return <div className="min-h-screen bg-[#020617]" />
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
                            {!isSignUp && (
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2px' }}>
                                    <button
                                        type="button"
                                        onClick={openForgotModal}
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            color: 'var(--accent)',
                                            fontSize: '11px',
                                            fontWeight: '700',
                                            cursor: 'pointer',
                                            padding: '2px 4px',
                                            letterSpacing: '0.03em'
                                        }}
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            )}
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
                        <p style={{ color: 'var(--text-soft)', fontSize: '14px', lineHeight: '1.6' }}>Simply enter your email and a secure key above. We'll send a confirmation One Time Password to your phone number to keep your identity safe. No social profile required!</p>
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
                        <p style={{ color: 'var(--text-soft)', fontSize: '14px', lineHeight: '1.6' }}>We've removed the "dark patterns" that keep you hooked. There are no liked usernames for your posts, no infinite feeds, and no engagement-driven notifications—just pure human connection when you need it.</p>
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

            {showForgotModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.78)',
                    backdropFilter: 'blur(10px)',
                    zIndex: 1000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem'
                }}>
                    <div style={{
                        width: '100%',
                        maxWidth: '420px',
                        backgroundColor: 'var(--card)',
                        border: '2px solid var(--card-border)',
                        borderRadius: '2rem',
                        padding: isMobile ? '1.5rem' : '2.25rem',
                        position: 'relative',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)'
                    }}>
                        <button
                            type="button"
                            onClick={() => setShowForgotModal(false)}
                            aria-label="Close"
                            style={{
                                position: 'absolute',
                                top: '1.25rem',
                                right: '1.25rem',
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-soft)',
                                cursor: 'pointer',
                                padding: '4px'
                            }}
                        >
                            <X size={20} />
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
                            <KeyRound size={20} style={{ color: 'var(--accent)' }} />
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text)', margin: 0 }}>
                                Reset Password
                            </h3>
                        </div>
                        <p style={{ fontSize: '12px', color: 'var(--text-soft)', marginBottom: '1.5rem' }}>
                            {forgotStage === 1 && 'Enter your User ID and registered mobile number.'}
                            {forgotStage === 2 && 'Enter the 6-digit verification OTP.'}
                            {forgotStage === 3 && 'Create your new password.'}
                        </p>

                        {forgotStage === 1 && (
                            <form onSubmit={handleForgotVerifyIdentity} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ color: 'var(--text)', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                        User ID (Email / Username)
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="your@email.com"
                                        value={forgotUserId}
                                        onChange={(e) => setForgotUserId(e.target.value)}
                                        style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', color: 'var(--text)', borderRadius: '1rem', padding: '0.875rem 1rem', fontSize: '14px', outline: 'none' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ color: 'var(--text)', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                        Mobile Number
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        placeholder="9876543210"
                                        value={forgotPhone}
                                        onChange={(e) => setForgotPhone(e.target.value)}
                                        style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', color: 'var(--text)', borderRadius: '1rem', padding: '0.875rem 1rem', fontSize: '14px', outline: 'none' }}
                                    />
                                </div>
                                {forgotError && (
                                    <div style={{ padding: '0.75rem', borderRadius: '0.875rem', fontSize: '11px', fontWeight: '700', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', color: '#f87171', textAlign: 'center' }}>
                                        {forgotError}
                                    </div>
                                )}
                                <button type="submit" disabled={forgotLoading} style={{ width: '100%', padding: '1rem', background: 'var(--accent)', color: 'white', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.15em', border: 'none', borderRadius: '1rem', cursor: 'pointer', opacity: forgotLoading ? 0.7 : 1 }}>
                                    {forgotLoading ? 'Verifying...' : 'Verify & Continue'}
                                </button>
                            </form>
                        )}

                        {forgotStage === 2 && (
                            <form onSubmit={handleForgotVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ color: 'var(--text)', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                        6-Digit OTP
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        required
                                        placeholder="Enter 6-digit OTP"
                                        value={forgotOtp}
                                        onChange={(e) => setForgotOtp(e.target.value)}
                                        style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', color: 'var(--text)', borderRadius: '1rem', padding: '0.875rem 1rem', fontSize: '16px', letterSpacing: '0.25em', textAlign: 'center', outline: 'none' }}
                                    />
                                </div>
                                {forgotError && (
                                    <div style={{ padding: '0.75rem', borderRadius: '0.875rem', fontSize: '11px', fontWeight: '700', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', color: '#f87171', textAlign: 'center' }}>
                                        {forgotError}
                                    </div>
                                )}
                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <button type="button" onClick={() => { setForgotStage(1); setForgotError('') }} style={{ flex: 1, padding: '0.9rem', background: 'rgba(255,255,255,0.06)', color: 'var(--text)', fontWeight: '700', fontSize: '12px', border: '1px solid var(--card-border)', borderRadius: '1rem', cursor: 'pointer' }}>
                                        Back
                                    </button>
                                    <button type="submit" style={{ flex: 2, padding: '0.9rem', background: 'var(--accent)', color: 'white', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.15em', border: 'none', borderRadius: '1rem', cursor: 'pointer' }}>
                                        Verify OTP
                                    </button>
                                </div>
                            </form>
                        )}

                        {forgotStage === 3 && (
                            <form onSubmit={handleForgotResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ color: 'var(--text)', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                        New Password
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showForgotPassword ? 'text' : 'password'}
                                            required
                                            placeholder="••••••••"
                                            value={forgotNewPassword}
                                            onChange={(e) => setForgotNewPassword(e.target.value)}
                                            style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', color: 'var(--text)', borderRadius: '1rem', padding: '0.875rem 3rem 0.875rem 1rem', fontSize: '14px', outline: 'none' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowForgotPassword(!showForgotPassword)}
                                            style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-soft)', cursor: 'pointer' }}
                                        >
                                            {showForgotPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ color: 'var(--text)', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                        Confirm New Password
                                    </label>
                                    <input
                                        type={showForgotPassword ? 'text' : 'password'}
                                        required
                                        placeholder="••••••••"
                                        value={forgotConfirmPassword}
                                        onChange={(e) => setForgotConfirmPassword(e.target.value)}
                                        style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)', color: 'var(--text)', borderRadius: '1rem', padding: '0.875rem 1rem', fontSize: '14px', outline: 'none' }}
                                    />
                                </div>
                                {forgotError && (
                                    <div style={{ padding: '0.75rem', borderRadius: '0.875rem', fontSize: '11px', fontWeight: '700', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', color: '#f87171', textAlign: 'center' }}>
                                        {forgotError}
                                    </div>
                                )}
                                {forgotSuccess && (
                                    <div style={{ padding: '0.75rem', borderRadius: '0.875rem', fontSize: '11px', fontWeight: '700', backgroundColor: 'rgba(34, 197, 94, 0.08)', border: '1px solid rgba(34, 197, 94, 0.25)', color: '#4ade80', textAlign: 'center' }}>
                                        {forgotSuccess}
                                    </div>
                                )}
                                <button type="submit" disabled={forgotLoading} style={{ width: '100%', padding: '1rem', background: 'var(--accent)', color: 'white', fontWeight: '800', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.15em', border: 'none', borderRadius: '1rem', cursor: 'pointer', opacity: forgotLoading ? 0.7 : 1 }}>
                                    {forgotLoading ? 'Updating...' : 'Reset Password'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}