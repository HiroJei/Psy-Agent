import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function getSupabaseRouteClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!
  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  const store = cookies()
  const access = store.get('sb-access-token')?.value
  const refresh = store.get('sb-refresh-token')?.value

  if (access && refresh) {
    try {
      await supabase.auth.setSession({ access_token: access, refresh_token: refresh })
    } catch (_) {}
  }

  return supabase
}
