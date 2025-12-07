'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useStore } from '@/store/store'
import { supabase } from '@/lib/supabase'
import { 
  Wallet, 
  Plus, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Users,
  Activity,
  Settings,
  LogOut
} from 'lucide-react'
import { signOut } from '@/lib/auth'

export default function DashboardPage() {
  const { 
    user, 
    paymentIdentities, 
    aiAgents, 
    payments,
    setPaymentIdentities,
    setAIAgents,
    setPayments 
  } = useStore()
  
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      // Load payment identities
      const { data: identities } = await supabase
        .from('payment_identities')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })

      if (identities) {
        setPaymentIdentities(identities)
      }

      // Load AI agents
      const { data: agents } = await supabase
        .from('ai_agents')
        .select(`*, payment_identities!inner(*)`)
        .eq('payment_identities.user_id', user?.id)

      if (agents) {
        setAIAgents(agents)
      }

      // Load recent payments
      const { data: recentPayments } = await supabase
        .from('payments')
        .select(`*, payment_identities!inner(*), ai_agents(*)`)
        .eq('payment_identities.user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(10)

      if (recentPayments) {
        setPayments(recentPayments)
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'executed': return 'text-green-500'
      case 'pending': return 'text-yellow-500'
      case 'failed': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'executed': return <CheckCircle className="h-4 w-4" />
      case 'pending': return <Clock className="h-4 w-4" />
      case 'failed': return <AlertCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="bg-purple-600 rounded-lg p-2">
                <Wallet className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Psy AutoAgent</h1>
                <p className="text-sm text-gray-500">AI-powered recurring payments</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link
                href="/settings"
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Settings className="h-5 w-5" />
              </Link>
              <button
                onClick={async () => {
                  try {
                    await fetch('/api/demo/seed', { method: 'POST' })
                    await loadDashboardData()
                  } catch (e) {
                    console.error(e)
                  }
                }}
                className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg"
              >
                Seed Demo
              </button>
              <button
                onClick={async () => {
                  await signOut()
                  window.location.href = '/'
                }}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.email?.split('@')[0]}!
          </h2>
          <p className="text-gray-600">
            Manage your payment identities and monitor autonomous payment execution.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Payment Identities</p>
                <p className="text-2xl font-bold text-gray-900">{paymentIdentities.length}</p>
              </div>
              <div className="bg-purple-100 rounded-lg p-3">
                <Wallet className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">AI Agents</p>
                <p className="text-2xl font-bold text-gray-900">{aiAgents.length}</p>
              </div>
              <div className="bg-blue-100 rounded-lg p-3">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Payments</p>
                <p className="text-2xl font-bold text-gray-900">{payments.length}</p>
              </div>
              <div className="bg-green-100 rounded-lg p-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Agents</p>
                <p className="text-2xl font-bold text-gray-900">
                  {aiAgents.filter(agent => agent.is_active).length}
                </p>
              </div>
              <div className="bg-emerald-100 rounded-lg p-3">
                <Activity className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Payment Identities</h3>
              <Link
                href="/identities/create"
                className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Create New</span>
              </Link>
            </div>
            
            {paymentIdentities.length === 0 ? (
              <div className="text-center py-8">
                <Wallet className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No payment identities created yet</p>
                <Link href="/identities/create" className="text-purple-600 hover:text-purple-700 mt-2 inline-block">
                  Create your first identity
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {paymentIdentities.slice(0, 3).map((identity) => (
                  <div key={identity.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{identity.name}</p>
                        <p className="text-sm text-gray-500 capitalize">{identity.identity_type}</p>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${identity.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{identity.is_active ? 'Active' : 'Inactive'}</div>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className="text-xs text-gray-600">Daily limit: {identity.policy_config?.daily_limit}</div>
                      <div className="text-xs text-gray-600">Frequency: {identity.policy_config?.frequency}</div>
                    </div>
                  </div>
                ))}
                {paymentIdentities.length > 3 && (
                  <Link href="/identities" className="text-purple-600 hover:text-purple-700 text-sm">
                    View all identities →
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Payments</h3>
              <Link
                href="/payments"
                className="text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                View All
              </Link>
            </div>
            
            {payments.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No payments executed yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {payments.slice(0, 5).map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`flex items-center space-x-1 ${getStatusColor(payment.status)}`}>
                        {getStatusIcon(payment.status)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {payment.amount} to {payment.recipient_address.slice(0, 6)}...{payment.recipient_address.slice(-4)}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(payment.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Agents Status */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">AI Agents Status</h3>
            <Link
              href="/agents"
              className="text-purple-600 hover:text-purple-700 text-sm font-medium"
            >
              Manage Agents
            </Link>
          </div>
          
          {aiAgents.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No AI agents created yet</p>
              <Link href="/agents" className="text-purple-600 hover:text-purple-700 mt-2 inline-block">
                Create your first agent
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aiAgents.map((agent) => (
                <div key={agent.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{agent.name}</h4>
                    <div className={`w-3 h-3 rounded-full ${
                      agent.is_active ? 'bg-green-500' : 'bg-gray-300'
                    }`}></div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Last execution: {agent.last_execution ? 
                      new Date(agent.last_execution).toLocaleString() : 
                      'Never'
                    }
                  </p>
                  <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                    agent.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {agent.is_active ? 'Active' : 'Inactive'}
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
