import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseRouteClient } from '@/lib/supabase-server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await getSupabaseRouteClient()
    const { data: { user } } = await supabase.auth.getUser()
    const devBypass = process.env.NEXT_PUBLIC_DEV_ALLOW_ANON === 'true'
    if (!user && !devBypass) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, type, policy } = body

    // Validate required fields
    if (!name || !type || !policy) {
      return NextResponse.json(
        { error: 'Missing required fields: name, type, policy' },
        { status: 400 }
      )
    }

    // Generate SDKey ID (mock implementation - in real app, this would use Psy SDK)
    const sdkeyId = `sdkey_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    // Create payment identity
    const { data, error } = await supabase
      .from('payment_identities')
      .insert({
        user_id: user?.id || 'dev-user',
        sdkey_id: sdkeyId,
        name,
        identity_type: type,
        policy_config: policy,
        is_active: true,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating payment identity:', error)
      return NextResponse.json(
        { error: 'Failed to create payment identity' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      identity_id: data.id,
      sdkey_id: data.sdkey_id,
      policy_hash: generatePolicyHash(policy), // Mock policy hash
    })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Mock function to generate policy hash
function generatePolicyHash(policy: any): string {
  return `hash_${JSON.stringify(policy).length}_${Date.now()}`
}
