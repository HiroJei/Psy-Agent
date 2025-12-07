import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseRouteClient } from '@/lib/supabase-server'

export async function POST(_req: NextRequest) {
  const supabase = getSupabaseRouteClient()
  const { data: { user } } = await supabase.auth.getUser()
  const devBypass = process.env.NEXT_PUBLIC_DEV_ALLOW_ANON === 'true'
  if (!user && !devBypass) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const policy = {
    daily_limit: 5000,
    allowed_tokens: ['0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c'],
    recipients: ['0x1234567890abcdef1234567890abcdef12345678','0xabcdef1234567890abcdef1234567890abcdef12'],
    frequency: 'weekly'
  }

  const { data: identity } = await supabase
    .from('payment_identities')
    .insert({
      user_id: user?.id || 'dev-user',
      sdkey_id: `sdkey_demo_${Date.now()}`,
      name: 'DAO Salary Payments',
      identity_type: 'dao_treasury',
      policy_config: policy,
      is_active: true,
    })
    .select()
    .single()

  const { data: agent } = await supabase
    .from('ai_agents')
    .insert({
      identity_id: identity.id,
      sdkey_id: `agent_demo_${Date.now()}`,
      name: 'AutoPay Agent v1',
      permissions: ['execute_payment','schedule_management'],
      is_active: true,
    })
    .select()
    .single()

  return NextResponse.json({ success: true, identity_id: identity.id, agent_id: agent.id })
}
