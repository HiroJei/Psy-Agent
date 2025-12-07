'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useStore } from '@/store/store'
import { CheckCircle, Clock, AlertCircle, FileSignature } from 'lucide-react'

export default function PaymentsPage() {
  const { user, payments, setPayments } = useStore()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadPayments()
  }, [])

  const loadPayments = async () => {
    try {
      const { data } = await supabase
        .from('payments')
        .select(`*, payment_identities!inner(*), ai_agents(*)`)
        .eq('payment_identities.user_id', user?.id)
        .order('created_at', { ascending: false })
      if (data) setPayments(data)
    } finally {
      setIsLoading(false)
    }
  }

  const statusIcon = (s: string) => {
    if (s === 'executed') return <CheckCircle className="h-5 w-5 text-green-600" />
    if (s === 'failed') return <AlertCircle className="h-5 w-5 text-red-600" />
    return <Clock className="h-5 w-5 text-yellow-600" />
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading payments...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Payments</h1>

        {payments.length === 0 ? (
          <div className="text-center py-16">
            <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No payments recorded yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
                {payments.map(payment => (
              <div key={payment.id} className="bg-white border rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {statusIcon(payment.status)}
                  <div>
                    <p className="font-medium text-gray-900">
                      <a href={`/payments/${payment.id}`} className="hover:underline">{payment.amount} to {payment.recipient_address}</a>
                    </p>
                    <p className="text-sm text-gray-500">Token: {payment.token_address}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <FileSignature className="h-4 w-4 text-purple-600" />
                  <a href={`/proofs/${payment.proof_hash}`} className="text-sm text-purple-700 hover:underline">Proof: {payment.proof_hash}</a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
