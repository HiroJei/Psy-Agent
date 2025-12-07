'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useStore } from '@/store/store'
import { Wallet, Plus } from 'lucide-react'

export default function IdentitiesPage() {
  const { user, paymentIdentities, setPaymentIdentities } = useStore()

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('payment_identities')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
      if (data) setPaymentIdentities(data)
    })()
  }, [user?.id])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-600 p-2 rounded-lg">
              <Wallet className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Payment Identities</h1>
          </div>
          <Link href="/identities/create" className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg">
            <Plus className="h-4 w-4" />
            <span>Create</span>
          </Link>
        </div>

        {paymentIdentities.length === 0 ? (
          <div className="text-center py-16 text-gray-600">No identities yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {paymentIdentities.map((id) => (
              <Link key={id.id} href={`/identities/${id.id}`} className="bg-white border rounded-xl p-5 hover:shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{id.name}</p>
                    <p className="text-sm text-gray-500 capitalize">{id.identity_type}</p>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${id.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{id.is_active ? 'Active' : 'Inactive'}</div>
                </div>
                <div className="mt-3 text-sm text-gray-600">
                  <div>Daily limit: {id.policy_config?.daily_limit}</div>
                  <div>Frequency: {id.policy_config?.frequency}</div>
                  <div>Recipients: {id.policy_config?.recipients?.length || 0}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

