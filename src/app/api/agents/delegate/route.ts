import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseRouteClient } from '@/lib/supabase-server'
import { logEvent } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const supabase = await getSupabaseRouteClient()
    const { data: { user } } = await supabase.auth.getUser()
    const devBypass = process.env.NEXT_PUBLIC_DEV_ALLOW_ANON === 'true'
    if (!user && !devBypass) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { agent_name, identity_id, permissions } = body
    if (!agent_name || !identity_id || !permissions) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    let query = supabase
      .from('payment_identities')
      .select('*')
      .eq('id', identity_id)
    if (user) {
      query = query.eq('user_id', user.id)
    }
    const { data: identity } = await query
      .single()

    if (!identity) {
      return NextResponse.json({ error: 'Identity not found' }, { status: 404 })
    }

    const { data, error } = await supabase
      .from('ai_agents')
      .insert({
        identity_id,
        sdkey_id: `agent_${Date.now()}`,
        name: agent_name,
        permissions,
        is_active: true,
      })
      .select()
      .single()

    if (error) {
      logEvent('agent_create_error', { error })
      return NextResponse.json({ error: 'Failed to create agent' }, { status: 500 })
    }

    logEvent('agent_created', { agent_id: data.id, identity_id })
    return NextResponse.json({ success: true, agent_id: data.id })
  } catch (e) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
