'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useStore } from '@/store/store'
import { Users, Plus, PauseCircle, PlayCircle } from 'lucide-react'

export default function AgentsPage() {
  const { user, aiAgents, setAIAgents } = useStore()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadAgents()
  }, [])

  const loadAgents = async () => {
    try {
      const { data } = await supabase
        .from('ai_agents')
        .select(`*, payment_identities!inner(*)`)
        .eq('payment_identities.user_id', user?.id)
      if (data) setAIAgents(data)
    } finally {
      setIsLoading(false)
    }
  }

  const toggleAgent = async (id: string, isActive: boolean) => {
    await supabase.from('ai_agents').update({ is_active: !isActive }).eq('id', id)
    await loadAgents()
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading agents...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Users className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">AI Agents</h1>
          </div>
          <Link
            href="/agents/create"
            className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
          >
            <Plus className="h-4 w-4" />
            <span>Create Agent</span>
          </Link>
        </div>

        {aiAgents.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-600">No agents yet. Create one from your identity.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {aiAgents.map(agent => (
              <div key={agent.id} className="bg-white border rounded-xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-gray-900">{agent.name}</p>
                    <p className="text-sm text-gray-500">Identity: {agent.identity_id}</p>
                  </div>
                  <div className={`w-2.5 h-2.5 rounded-full ${agent.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                </div>
                <p className="text-sm text-gray-600 mb-4">Permissions: {Array.isArray(agent.permissions) ? agent.permissions.join(', ') : 'N/A'}</p>
                <button
                  onClick={() => toggleAgent(agent.id, agent.is_active)}
                  className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg text-white ${agent.is_active ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                >
                  {agent.is_active ? <PauseCircle className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                  <span>{agent.is_active ? 'Pause' : 'Activate'}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
