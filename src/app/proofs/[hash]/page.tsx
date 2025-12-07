'use client'

import { useParams } from 'next/navigation'

export default function ProofExplorerPage() {
  const params = useParams()
  const hash = params?.hash as string
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Proof Explorer</h1>
        <div className="bg-white border rounded-xl p-6">
          <p className="text-gray-700">Proof Hash</p>
          <pre className="mt-2 p-3 bg-gray-50 rounded-lg text-sm overflow-x-auto">{hash}</pre>
          <p className="mt-4 text-gray-600">(Mock proof viewer – integrate on-chain verification details here.)</p>
        </div>
      </div>
    </div>
  )
}

