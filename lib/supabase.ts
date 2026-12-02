// Supabase client initialization with runtime checks
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl) {
    console.error('[Supabase] NEXT_PUBLIC_SUPABASE_URL is not defined')
    throw new Error('Supabase URL missing')
}
if (!supabaseAnonKey) {
    console.error('[Supabase] NEXT_PUBLIC_SUPABASE_ANON_KEY is not defined')
    throw new Error('Supabase anon key missing')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
