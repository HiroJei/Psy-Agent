import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseRouteClient } from '@/lib/supabase-server'
import { logEvent } from '@/lib/logger'
import { executePaymentOnPsy } from '@/lib/psy'

function intervalSeconds(freq: 'daily'|'weekly'|'monthly') {
  if (freq === 'daily') return 24*60*60
  if (freq === 'weekly') return 7*24*60*60
  return 30*24*60*60
}

export async function POST(_req: NextRequest) {
  const supabase = await getSupabaseRouteClient()
  const { data: { user } } = await supabase.auth.getUser()
  const devBypass = process.env.NEXT_PUBLIC_DEV_ALLOW_ANON === 'true'
  if (!user && !devBypass) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let identitiesQuery = supabase
    .from('payment_identities')
    .select('*')
  if (user) identitiesQuery = identitiesQuery.eq('user_id', user.id)
  const { data: identities } = await identitiesQuery

  const now = Math.floor(Date.now()/1000)
  const executed: any[] = []

  for (const identity of identities || []) {
    const policy = identity.policy_config || {}
    const recipients: string[] = policy.recipients || []
    const freq: 'daily'|'weekly'|'monthly' = policy.frequency || 'weekly'
    const delta = intervalSeconds(freq)

    for (const recipient of recipients) {
      const { data: last } = await supabase
        .from('payments')
        .select('*')
        .eq('identity_id', identity.id)
        .eq('recipient_address', recipient)
        .eq('status', 'executed')
        .order('executed_at', { ascending: false })
        .limit(1)

      const lastTime = last && last[0]?.executed_at ? Math.floor(new Date(last[0].executed_at).getTime()/1000) : 0
      const due = lastTime === 0 || (now - lastTime) >= delta

      if (due) {
        const amount = Math.min(policy.daily_limit || 0, (policy.daily_limit || 0))
        const token = (policy.allowed_tokens && policy.allowed_tokens[0]) || '0xTOKEN'
        const proofHash = `mock_${identity.sdkey_id}_${recipient}_${Date.now()}`.slice(0,66)

        const psy = await executePaymentOnPsy({
          identityId: identity.id,
          recipient,
          amount: String(amount || 0),
          token,
          proof: proofHash,
        })
        if (!psy.ok) {
          logEvent('scheduler_psy_error', { error: psy.error })
          continue
        }

        const { data: payment } = await supabase
          .from('payments')
          .insert({
            identity_id: identity.id,
            agent_id: null,
            recipient_address: recipient,
            amount: String(amount || 0),
            token_address: token,
            proof_hash: proofHash,
            status: 'executed',
            executed_at: new Date().toISOString()
          })
          .select()
          .single()
        if (payment) executed.push(payment)
      }
    }
  }

  logEvent('scheduler_run', { executed_count: executed.length })
  return NextResponse.json({ success: true, executed_count: executed.length })
}
