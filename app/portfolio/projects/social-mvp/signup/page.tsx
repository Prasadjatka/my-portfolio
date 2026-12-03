'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Mail, Lock, ArrowRight, Eye, EyeOff, Camera, Sparkles } from 'lucide-react'
import imageCompression from 'browser-image-compression'

export default function SignUp() {
  const [stage, setStage] = useState(1) // Track the current stage (1, 2, or 3)
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [avatar, setAvatar] = useState<string | null>(null)
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        router.push('/portfolio/projects/social-mvp/dashboard')
      }
    }
    checkSession()
  }, [router])

  const handleNextStage = () => {
    setMessage('')
    if (stage === 1) {
      if (!displayName) {
        setMessage('Name is required')
        return
      }
      if (!displayName || displayName.length < 3 || displayName.length > 29) {
        setMessage('Name must be between 3 and 29 characters')
        return
      }
      if (!email || !isValidEmail(email)) {
        setMessage('Invalid email format')
        return
      }
      const phoneRegex = /^[6-9]\d{8,9}$/;
      if (!phone || !phoneRegex.test(phone)) {
        setMessage('Phone number must be 9 or 10 digits, starting with a digit between 6 and 9');
        return;
      }
    } else if (stage === 2) {
      if (!password || password.length < 6 || password.length > 29) {
        setMessage('Password must be between 6 and 29 characters')
        return
      }
      if (password !== confirmPassword) {
        setMessage('Passwords do not match')
        return
      }
    }
    setStage(stage + 1)
  }

  const handlePreviousStage = () => {
    setStage(stage - 1)
    setMessage('')
  }

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    const MAX_FILE_SIZE = 60 * 1024; // 60KB
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    if (!ALLOWED_TYPES.includes(file.type)) {
      setMessage('Only JPG, PNG or WEBP images are allowed.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      try {
        const options = {
          maxSizeMB: MAX_FILE_SIZE / 1024 / 1024, // 60KB limit
          maxWidthOrHeight: 1024,
          useWebWorker: true,
          fileType: 'image/webp',
        };

        const compressedFile = await imageCompression(file, options);
        setAvatar(URL.createObjectURL(compressedFile));
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    } else {
      setAvatar(URL.createObjectURL(file));
      setLoading(false);
    }

    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (stage === 3) {
      if (!avatar) {
        setMessage('Please upload an avatar image');
        setLoading(false);
        return;
      }

      if (!bio) {
        setMessage('Bio cannot be empty');
        setLoading(false);
        return;
      }

      if (!agreeTerms) {
        setMessage('You must agree to the Terms and Privacy Policy');
        setLoading(false);
        return;
      }
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/portfolio/projects/social-mvp/auth/callback`,
          data: {
            display_name: displayName,
            phone: phone,
            bio: bio,
          },
        }
      });

      if (authError) {
        setMessage('Error creating account: ' + authError.message);
        setLoading(false);
        return;
      }

      const { user, session } = authData;
      if (!user) {
        setMessage('User registration failed.');
        setLoading(false);
        return;
      }

      if (!session) {
        setMessage('Account created! Please check your email to confirm your account, then sign in.');
        setLoading(false);
        return;
      }

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert([
          {
            id: user.id,
            username: email,
            display_name: displayName,
            phone: phone,
            avatar_url: '',
            bio: bio,
          },
        ]);

      if (profileError) {
        setMessage('Error saving profile details: ' + profileError.message);
        setLoading(false);
        return;
      }

      setMessage('Account created successfully!');

      await uploadAvatarAndUpdateProfile(user.id);
      router.push('/portfolio/projects/social-mvp/dashboard');
    } catch (error) {
      setMessage('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const uploadAvatarAndUpdateProfile = async (profileId: string) => {
    if (!avatar) return;

    setLoading(true);

    try {
      const avatarFile = await fetch(avatar).then((res) => res.blob());
      const timestamp = Date.now();
      const filePath = `post-images/${profileId}/avatar_${timestamp}.webp`;

      const { error: uploadError } = await supabase.storage
        .from('post-images')
        .upload(filePath, avatarFile, {
          cacheControl: '3600',
          upsert: true,
          contentType: 'image/webp',
        });

      if (uploadError) {
        setMessage('Error uploading avatar: ' + uploadError.message);
        setLoading(false);
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('post-images')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', profileId);

      if (updateError) {
        setMessage('Error updating avatar URL in profile: ' + updateError.message);
        setLoading(false);
        return;
      }

      setMessage('Avatar uploaded and profile updated successfully!');
    } catch (err) {
      setMessage('Error uploading avatar. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isValidEmail = (email: string) =>
  /^[^\s@]+@(gmail\.com|yahoo\.com|grr\.la)$/.test(email.trim().toLowerCase())

  return (
  <>
    <div style={{
      backgroundColor: 'var(--bg)',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '440px',
        padding: '2rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative'
      }}>
        <div style={{
          position: 'absolute',
          top: '-20%',
          left: '-20%',
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)',
          filter: 'blur(120px)',
          pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative', zIndex: 10, marginBottom: '3rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{
            backgroundColor: 'var(--accent)',
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.5rem',
            boxShadow: '0 10px 30px -10px var(--accent-soft)'
          }}>
            <Mail style={{ color: 'white' }} size={32} />
          </div>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '900',
            color: 'var(--text)',
            letterSpacing: '-0.025em',
            marginBottom: '0.5rem',
            display: 'flex',
            alignItems: 'center'
          }}>
            SOCIAL<span style={{ color: 'var(--accent)', fontStyle: 'italic', marginLeft: '4px' }}>MVP</span>
          </h1>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--accent-soft)',
            fontSize: '10px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.3em'
          }}>
            <Sparkles size={12} style={{ color: 'var(--accent)' }} />
            Next-Gen Messaging
          </div>
        </div>

        <div style={{
          width: '100%',
          backgroundColor: 'var(--card)',
          border: '2px solid var(--card-border)',
          borderRadius: '2rem',
          padding: '2.5rem',
          position: 'relative',
          zIndex: 10,
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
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
            fontSize: '1.25rem',
            fontWeight: '700',
            color: 'var(--text)',
            marginBottom: '2rem',
            textAlign: 'center',
            letterSpacing: '-0.025em'
          }}>
            Create Identity
          </h2>

          {message && (
            <div style={{
              padding: '1rem',
              borderRadius: '1rem',
              fontSize: '10px',
              fontWeight: '900',
              textTransform: 'uppercase',
              border: '1px solid',
              backgroundColor: message.includes('success') ? 'rgba(34, 197, 94, 0.05)' : 'rgba(239, 68, 68, 0.05)',
              borderColor: message.includes('success') ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
              color: message.includes('success') ? '#4ade80' : '#f87171',
              textAlign: 'center',
              marginBottom: '1rem'
            }}>
              {message.toUpperCase()}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Stage 1: Name and Email */}
            {stage === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{
                  color: 'var(--text)',
                  fontSize: '10px',
                  fontWeight: '900',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginLeft: '4px'
                }}>Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your Name"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--card-border)',
                    color: 'var(--text)',
                    borderRadius: '1rem',
                    padding: '0.875rem 1rem',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'all 0.2s'
                  }}
                />
                <label style={{
                  color: 'var(--text)',
                  fontSize: '10px',
                  fontWeight: '900',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginLeft: '4px'
                }}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--card-border)',
                    color: 'var(--text)',
                    borderRadius: '1rem',
                    padding: '0.875rem 1rem',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'all 0.2s'
                  }}
                />

                <label style={{
                  color: 'var(--text)',
                  fontSize: '10px',
                  fontWeight: '900',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginLeft: '4px'
                }}>Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--card-border)',
                    color: 'var(--text)',
                    borderRadius: '1rem',
                    padding: '0.875rem 1rem',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'all 0.2s'
                  }}
                />
                <button type="button" className="enable-btn" onClick={handleNextStage}>
  Next
</button>
              </div>
            )}
            {/* Stage 2: Password */}
{stage === 2 && (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <label style={{
      color: 'var(--text)',
      fontSize: '10px',
      fontWeight: '900',
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      marginLeft: '4px'
    }}>Password</label>
    <input
      type={showPassword ? 'text' : 'password'}
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      placeholder="Password"
      style={{
        width: '100%',
        backgroundColor: 'var(--card)',
        border: '1px solid var(--card-border)',
        color: 'var(--text)',
        borderRadius: '1rem',
        padding: '0.875rem 1rem',
        fontSize: '14px',
        outline: 'none',
        transition: 'all 0.2s'
      }}
    />
    <label style={{
      color: 'var(--text)',
      fontSize: '10px',
      fontWeight: '900',
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      marginLeft: '4px'
    }}>Confirm Password</label>
    <input
      type={showPassword ? 'text' : 'password'}
      value={confirmPassword}
      onChange={(e) => setConfirmPassword(e.target.value)}
      placeholder="Confirm Password"
      style={{
        width: '100%',
        backgroundColor: 'var(--card)',
        border: '1px solid var(--card-border)',
        color: 'var(--text)',
        borderRadius: '1rem',
        padding: '0.875rem 1rem',
        fontSize: '14px',
        outline: 'none',
        transition: 'all 0.2s'
      }}
    />
    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
  <button type="button" className="secondary-btn enable-btn" onClick={handlePreviousStage}>
    Back
  </button>
  <button type="button" className="enable-btn" onClick={handleNextStage}>
    Next
  </button>
</div>
  </div>
)}

{/* Stage 3: Avatar */}
{stage === 3 && (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <label style={{
      color: 'var(--text)',
      fontSize: '10px',
      fontWeight: '900',
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      marginLeft: '4px'
    }}>Avatar</label>
    <input
      type="file"
      accept="image/*"
      onChange={handleImageSelect}
      style={{
        width: '100%',
        backgroundColor: 'var(--card)',
        border: '1px solid var(--card-border)',
        color: 'var(--text)',
        borderRadius: '1rem',
        padding: '0.875rem 1rem',
        fontSize: '14px',
        outline: 'none',
        transition: 'all 0.2s'
      }}
    />
    {avatar && <img src={avatar} alt="Selected Avatar" width="100" />}
    <label style={{
      color: 'var(--text)',
      fontSize: '10px',
      fontWeight: '900',
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      marginLeft: '4px'
    }}>Bio</label>
    <textarea
      value={bio}
      onChange={(e) => setBio(e.target.value)}
      placeholder="Tell us about yourself"
      style={{
        width: '100%',
        backgroundColor: 'var(--card)',
        border: '1px solid var(--card-border)',
        color: 'var(--text)',
        borderRadius: '1rem',
        padding: '0.875rem 1rem',
        fontSize: '14px',
        outline: 'none',
        transition: 'all 0.2s'
      }}
    />
    
    {/* Terms and Privacy Policy Checkbox */}
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginTop: '-8px'
    }}>
      <input
        type="checkbox"
        checked={agreeTerms}
        onChange={(e) => setAgreeTerms(e.target.checked)}
        style={{
          width: '16px',
          height: '16px',
          cursor: 'pointer'
        }}
      />
      <span style={{
        fontSize: '11px',
        color: 'var(--text)'
      }}>
        I agree to the{" "}
        <a href="/portfolio/projects/social-mvp/terms" style={{ color: 'var(--accent)', fontWeight: '600' }}>
          Terms
        </a>{" "}
        and{" "}
        <a href="/portfolio/projects/social-mvp/privacy" style={{ color: 'var(--accent)', fontWeight: '600' }}>
          Privacy Policy
        </a>
      </span>
    </div>
	<div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
  <button type="button" className="secondary-btn enable-btn" onClick={handlePreviousStage}>
    Back
  </button>
  <button type="submit" className="enable-btn" disabled={loading}>
    Register
  </button>
</div>
  </div>
)}
          </form>
        </div>
      </div>
</div>
    <style jsx>{`
      .enable-btn {
        width: 100%;
        padding: 1.125rem;
        background: var(--accent);
        color: white;
        font-weight: 900;
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.2em;
        border: none;
        border-radius: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        cursor: pointer;
        box-shadow: 0 2px 12px rgba(0,0,0,0.4);
        margin-top: 0.5rem;
        transition: background 0.3s ease, transform 0.2s ease, box-shadow 0.3s ease;
      }

      .enable-btn:hover {
        background: var(--accent-hover);
      }

      .enable-btn:active {
        transform: scale(0.98);
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      }

      .enable-btn:disabled {
        cursor: not-allowed;
        opacity: 0.7;
      }
	  /* Secondary Back Button */
  .secondary-btn {
    flex: 0.15; /* ~15% width */
    background: transparent;
    color: var(--accent);
    border: 2px solid var(--accent);
    box-shadow: none;
  }

  .secondary-btn:hover {
    background: rgba(59, 130, 246, 0.1); /* light accent hover effect */
  }

  .secondary-btn:active {
    transform: scale(0.98);
    box-shadow: none;
  }
  
  /* Primary Register button gets ~75% width */
  .enable-btn:not(.secondary-btn) {
    flex: 0.75;
  }
    `}</style>
  </>
  )
}