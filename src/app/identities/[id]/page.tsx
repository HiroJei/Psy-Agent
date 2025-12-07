'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Shield, Users, Clock, DollarSign, PlayCircle } from 'lucide-react'

export default function IdentityDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const [identity, setIdentity] = useState<any>(null)
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('payment_identities').select('*').eq('id', id).single()
      setIdentity(data)
      const { data: p } = await supabase
        .from('payments')
        .select('*')
        .eq('identity_id', id)
        .order('created_at', { ascending: false })
      setPayments(p || [])
      setLoading(false)
    })()
  }, [id])

  const runScheduler = async () => {
    setRunning(true)
    await fetch('/api/scheduler/run', { method: 'POST' })
    const { data: p } = await supabase
      .from('payments')
      .select('*')
      .eq('identity_id', id)
      .order('created_at', { ascending: false })
    setPayments(p || [])
    setRunning(false)
  }

  if (loading || !identity) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-600">Loading...</div>

  const policy = identity.policy_config || {}

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white border rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{identity.name}</h1>
              <p className="text-sm text-gray-500 capitalize">{identity.identity_type}</p>
            </div>
            <button onClick={runScheduler} disabled={running} className="inline-flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-4 py-2 rounded-lg">
              <PlayCircle className="h-4 w-4" />
              <span>{running ? 'Running...' : 'Trigger Payments'}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="flex items-center space-x-2 text-gray-700"><DollarSign className="h-4 w-4" /><span>Daily limit: {policy.daily_limit}</span></div>
            <div className="flex items-center space-x-2 text-gray-700"><Clock className="h-4 w-4" /><span>Frequency: {policy.frequency}</span></div>
            <div className="flex items-center space-x-2 text-gray-700"><Users className="h-4 w-4" /><span>Recipients: {policy.recipients?.length || 0}</span></div>
          </div>
        </div>

        <div className="bg-white border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Payments</h2>
          {payments.length === 0 ? (
            <div className="text-gray-600">No payments yet.</div>
          ) : (
            <div className="space-y-3">
              {payments.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{p.amount} to {p.recipient_address}</p>
                    <p className="text-sm text-gray-500">Status: {p.status} • Proof: {p.proof_hash}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

