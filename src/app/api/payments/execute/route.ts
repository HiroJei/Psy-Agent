import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseRouteClient } from '@/lib/supabase-server'
import { logEvent } from '@/lib/logger'
import { executePaymentOnPsy } from '@/lib/psy'

export async function POST(request: NextRequest) {
  try {
    const supabase = await getSupabaseRouteClient()
    const { data: { user } } = await supabase.auth.getUser()
    const devBypass = process.env.NEXT_PUBLIC_DEV_ALLOW_ANON === 'true'
    if (!user && !devBypass) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { identity_id, recipient, amount, token, proof } = body
    if (!identity_id || !recipient || !amount || !token || !proof) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    let identQuery = supabase
      .from('payment_identities')
      .select('*')
      .eq('id', identity_id)
    if (user) identQuery = identQuery.eq('user_id', user.id)
    const { data: identity } = await identQuery
      .single()

    if (!identity) {
      return NextResponse.json({ error: 'Identity not found' }, { status: 404 })
    }

    const psy = await executePaymentOnPsy({
      identityId: identity_id,
      recipient,
      amount,
      token,
      proof
    })
    if (!psy.ok) {
      logEvent('psy_execute_error', { error: psy.error })
      return NextResponse.json({ error: 'Psy execution failed', detail: psy.error }, { status: 502 })
    }

    const { data, error } = await supabase
      .from('payments')
      .insert({
        identity_id,
        agent_id: null,
        recipient_address: recipient,
        amount,
        token_address: token,
        proof_hash: String(proof).slice(0, 66),
        status: 'executed',
        executed_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      logEvent('payment_record_error', { error })
      return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
    }

    logEvent('payment_recorded', { payment_id: data.id, identity_id, tx_hash: psy.txHash })
    return NextResponse.json({ success: true, payment_id: data.id, tx_hash: psy.txHash })
  } catch (e) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
