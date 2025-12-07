'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/store/store'
import { 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  DollarSign, 
  Users, 
  Clock,
  Shield,
  Wallet
} from 'lucide-react'

interface PolicyConfig {
  daily_limit: number
  allowed_tokens: string[]
  recipients: string[]
  frequency: 'daily' | 'weekly' | 'monthly'
  start_date?: string
  end_date?: string
}

interface FormData {
  name: string
  type: 'salary' | 'dao_treasury' | 'subscription' | 'custom'
  policy: PolicyConfig
}

export default function CreateIdentityPage() {
  const router = useRouter()
  const { addPaymentIdentity } = useStore()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState<FormData>({
    name: '',
    type: 'custom',
    policy: {
      daily_limit: 1000,
      allowed_tokens: ['0xA0b86a33E6441e0A421e56c1CBAe4b4c24f4Ab6c'], // Mock USDC
      recipients: [],
      frequency: 'weekly'
    }
  })

  const steps = [
    { id: 1, name: 'Identity Type', icon: Wallet },
    { id: 2, name: 'Basic Info', icon: Shield },
    { id: 3, name: 'Policy Rules', icon: DollarSign },
    { id: 4, name: 'Recipients', icon: Users },
    { id: 5, name: 'Review', icon: Check }
  ]

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/identities/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          type: formData.type,
          policy: formData.policy,
        }),
      })

      const result = await response.json()

      if (result.success) {
        // Add to store
        addPaymentIdentity({
          id: result.identity_id,
          user_id: '',
          sdkey_id: result.sdkey_id,
          name: formData.name,
          identity_type: formData.type,
          policy_config: formData.policy,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        
        router.push('/dashboard')
      } else {
        setError(result.error || 'Failed to create payment identity')
      }
    } catch (error) {
      setError('An error occurred while creating the payment identity')
    } finally {
      setIsLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Choose Identity Type</h3>
              <p className="text-gray-600 mb-6">
                Select the type of payment identity that best matches your use case.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { type: 'salary', title: 'Salary Payments', desc: 'Automated salary disbursements for teams' },
                { type: 'dao_treasury', title: 'DAO Treasury', desc: 'Decentralized treasury management' },
                { type: 'subscription', title: 'Subscription Service', desc: 'Recurring subscription payments' },
                { type: 'custom', title: 'Custom', desc: 'Fully customizable payment rules' }
              ].map((option) => (
                <div
                  key={option.type}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.type === option.type
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setFormData({ ...formData, type: option.type as any })}
                >
                  <h4 className="font-medium text-gray-900 mb-1">{option.title}</h4>
                  <p className="text-sm text-gray-600">{option.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
              <p className="text-gray-600 mb-6">
                Provide a name and description for your payment identity.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Identity Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., Monthly Team Salaries"
                />
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Policy Rules</h3>
              <p className="text-gray-600 mb-6">
                Define the spending limits and frequency for your payments.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Spending Limit (USD)
                </label>
                <input
                  type="number"
                  value={formData.policy.daily_limit}
                  onChange={(e) => setFormData({
                    ...formData,
                    policy: { ...formData.policy, daily_limit: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Frequency
                </label>
                <select
                  value={formData.policy.frequency}
                  onChange={(e) => setFormData({
                    ...formData,
                    policy: { ...formData.policy, frequency: e.target.value as any }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recipient Allowlist</h3>
              <p className="text-gray-600 mb-6">
                Add wallet addresses that are allowed to receive payments from this identity.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Wallet Addresses (one per line)
                </label>
                <textarea
                  value={formData.policy.recipients.join('\n')}
                  onChange={(e) => setFormData({
                    ...formData,
                    policy: { 
                      ...formData.policy, 
                      recipients: e.target.value.split('\n').filter(addr => addr.trim()) 
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows={4}
                  placeholder="0x123...\n0x456..."
                />
              </div>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Configuration</h3>
              <p className="text-gray-600 mb-6">
                Please review your payment identity configuration before creating it.
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Identity Details</h4>
                <div className="space-y-1 text-sm">
                  <p><span className="font-medium">Name:</span> {formData.name}</p>
                  <p><span className="font-medium">Type:</span> {formData.type.replace('_', ' ').toUpperCase()}</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Policy Rules</h4>
                <div className="space-y-1 text-sm">
                  <p><span className="font-medium">Daily Limit:</span> ${formData.policy.daily_limit}</p>
                  <p><span className="font-medium">Frequency:</span> {formData.policy.frequency}</p>
                  <p><span className="font-medium">Recipients:</span> {formData.policy.recipients.length} addresses</p>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Payment Identity</h1>
          <p className="text-gray-600">
            Set up a programmable identity for autonomous recurring payments
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                    currentStep >= step.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="ml-3">
                    <p className={`text-sm font-medium ${
                      currentStep >= step.id ? 'text-purple-600' : 'text-gray-500'
                    }`}>
                      {step.name}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`ml-4 w-12 h-0.5 ${
                      currentStep > step.id ? 'bg-purple-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1 || isLoading}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <div className="flex space-x-4">
            {currentStep < steps.length ? (
              <button
                onClick={handleNext}
                disabled={isLoading}
                className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-2 rounded-lg transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-2 rounded-lg transition-colors"
              >
                {isLoading ? 'Creating...' : 'Create Identity'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}