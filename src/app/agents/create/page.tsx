'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AgentCreatePage() {
  const router = useRouter()
  const [identities, setIdentities] = useState<any[]>([])
  const [form, setForm] = useState({ agent_name: '', identity_id: '', permissions: ['execute_payment'] as any })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('payment_identities').select('*').order('created_at', { ascending: false })
      setIdentities(data || [])
    })()
  }, [])

  const submit = async () => {
    setLoading(true)
    setError('')
    const res = await fetch('/api/agents/delegate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    const json = await res.json()
    if (json.success) router.push('/agents')
    else setError(json.error || 'Failed to create agent')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Create AI Agent</h1>
        <div className="bg-white border rounded-xl p-6 space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm">{error}</div>}
          <div>
            <label className="text-sm text-gray-600">Agent name</label>
            <input
              type="text"
              value={form.agent_name}
              onChange={(e) => setForm({ ...form, agent_name: e.target.value })}
              className="mt-1 w-full border rounded-lg px-3 py-2"
              placeholder="AutoPay Agent v1"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Payment identity</label>
            <select
              value={form.identity_id}
              onChange={(e) => setForm({ ...form, identity_id: e.target.value })}
              className="mt-1 w-full border rounded-lg px-3 py-2"
            >
              <option value="">Select identity</option>
              {identities.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-600">Permissions</label>
            <div className="mt-2 space-y-2">
              {['execute_payment','schedule_management','delegate_management'].map(p => (
                <label key={p} className="flex items-center space-x-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.permissions.includes(p)}
                    onChange={(e) => {
                      const checked = e.target.checked
                      setForm({
                        ...form,
                        permissions: checked ? [...form.permissions, p] : form.permissions.filter((x: string) => x !== p)
                      })
                    }}
                  />
                  <span>{p}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end">
            <button
              onClick={submit}
              disabled={loading || !form.agent_name || !form.identity_id}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white rounded-lg"
            >
              {loading ? 'Creating...' : 'Create Agent'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

