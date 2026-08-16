import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase client for the browser.
 *
 * The anon key is public by design — it is safe to ship to the client because
 * every table is protected by Row Level Security (see supabase/migrations).
 * Never put the service_role key here or anywhere in the frontend.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and fill in your Supabase project credentials.',
  )
}

export const supabase: SupabaseClient = createClient(url, anonKey)
