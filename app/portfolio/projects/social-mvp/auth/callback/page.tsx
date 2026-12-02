'use client'

import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AuthCallback() {
  const router = useRouter()

  useEffect(() => {
    const handleCallback = async () => {
      const { data, error } = await supabase.auth.getSession()
      if (!error && data.session) {
        router.push('/portfolio/projects/social-mvp/dashboard')
      } else {
        router.push('/portfolio/projects/social-mvp')
      }
    }
    handleCallback()
  }, [router])

  return (
    <div className="flex h-screen items-center justify-center bg-slate-950 text-white font-mono uppercase tracking-[0.2em] text-xs">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        Authenticating...
      </div>
    </div>
  )
}
