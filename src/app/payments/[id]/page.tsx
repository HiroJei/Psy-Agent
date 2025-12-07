'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { FileSignature } from 'lucide-react'

export default function PaymentDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const [payment, setPayment] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('payments').select('*').eq('id', id).single()
      setPayment(data)
      setLoading(false)
    })()
  }, [id])

  if (loading || !payment) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-600">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white border rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <FileSignature className="h-5 w-5 text-purple-600" />
            <h1 className="text-2xl font-bold text-gray-900">Payment Detail</h1>
          </div>
          <div className="space-y-2 text-gray-700">
            <div><span className="font-medium">Recipient:</span> {payment.recipient_address}</div>
            <div><span className="font-medium">Amount:</span> {payment.amount}</div>
            <div><span className="font-medium">Token:</span> {payment.token_address}</div>
            <div><span className="font-medium">Status:</span> {payment.status}</div>
            <div><span className="font-medium">Proof Hash:</span> {payment.proof_hash}</div>
            <div><span className="font-medium">Executed At:</span> {payment.executed_at ? new Date(payment.executed_at).toLocaleString() : '—'}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

