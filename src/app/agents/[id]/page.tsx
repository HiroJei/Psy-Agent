'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Activity } from 'lucide-react'

export default function AgentDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const [agent, setAgent] = useState<any>(null)
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('ai_agents').select('*').eq('id', id).single()
      setAgent(data)
      const { data: p } = await supabase
        .from('payments')
        .select('*')
        .eq('agent_id', id)
        .order('created_at', { ascending: false })
      setPayments(p || [])
      setLoading(false)
    })()
  }, [id])

  if (loading || !agent) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-600">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white border rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{agent.name}</h1>
              <p className="text-sm text-gray-500">SDKey: {agent.sdkey_id}</p>
            </div>
            <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${agent.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{agent.is_active ? 'Active' : 'Inactive'}</div>
          </div>
          <div className="mt-3 text-sm text-gray-600">Permissions: {Array.isArray(agent.permissions) ? agent.permissions.join(', ') : 'N/A'}</div>
          <div className="mt-1 text-sm text-gray-600">Last execution: {agent.last_execution ? new Date(agent.last_execution).toLocaleString() : 'Never'}</div>
        </div>

        <div className="bg-white border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Agent Executions</h2>
          {payments.length === 0 ? (
            <div className="text-gray-600">No payments yet.</div>
          ) : (
            <div className="space-y-3">
              {payments.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Activity className="h-4 w-4 text-emerald-600" />
                    <p className="font-medium text-gray-900">{p.amount} to {p.recipient_address}</p>
                  </div>
                  <p className="text-sm text-gray-500">Status: {p.status} • Proof: {p.proof_hash}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

