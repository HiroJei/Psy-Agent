import { create } from 'zustand'
import { PaymentIdentity, AIAgent, Payment } from '@/lib/supabase'

interface AppState {
  user: {
    id: string | null
    email: string | null
    walletAddress: string | null
  } | null
  paymentIdentities: PaymentIdentity[]
  aiAgents: AIAgent[]
  payments: Payment[]
  isLoading: boolean
  error: string | null
  
  // Actions
  setUser: (user: AppState['user']) => void
  setPaymentIdentities: (identities: PaymentIdentity[]) => void
  setAIAgents: (agents: AIAgent[]) => void
  setPayments: (payments: Payment[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  addPaymentIdentity: (identity: PaymentIdentity) => void
  addAIAgent: (agent: AIAgent) => void
  addPayment: (payment: Payment) => void
  updatePaymentStatus: (paymentId: string, status: Payment['status']) => void
}

export const useStore = create<AppState>((set) => ({
  user: null,
  paymentIdentities: [],
  aiAgents: [],
  payments: [],
  isLoading: false,
  error: null,
  
  setUser: (user) => set({ user }),
  setPaymentIdentities: (paymentIdentities) => set({ paymentIdentities }),
  setAIAgents: (aiAgents) => set({ aiAgents }),
  setPayments: (payments) => set({ payments }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  
  addPaymentIdentity: (identity) => set((state) => ({
    paymentIdentities: [...state.paymentIdentities, identity]
  })),
  
  addAIAgent: (agent) => set((state) => ({
    aiAgents: [...state.aiAgents, agent]
  })),
  
  addPayment: (payment) => set((state) => ({
    payments: [...state.payments, payment]
  })),
  
  updatePaymentStatus: (paymentId, status) => set((state) => ({
    payments: state.payments.map(payment => 
      payment.id === paymentId ? { ...payment, status } : payment
    )
  }))
}))