import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          wallet_address: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          wallet_address: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          wallet_address?: string
          created_at?: string
          updated_at?: string
        }
      }
      payment_identities: {
        Row: {
          id: string
          user_id: string
          sdkey_id: string
          name: string
          identity_type: 'salary' | 'dao_treasury' | 'subscription' | 'custom'
          policy_config: any
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          sdkey_id: string
          name: string
          identity_type: 'salary' | 'dao_treasury' | 'subscription' | 'custom'
          policy_config: any
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          sdkey_id?: string
          name?: string
          identity_type?: 'salary' | 'dao_treasury' | 'subscription' | 'custom'
          policy_config?: any
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      ai_agents: {
        Row: {
          id: string
          identity_id: string
          sdkey_id: string
          name: string
          permissions: any
          is_active: boolean
          last_execution: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          identity_id: string
          sdkey_id: string
          name: string
          permissions: any
          is_active?: boolean
          last_execution?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          identity_id?: string
          sdkey_id?: string
          name?: string
          permissions?: any
          is_active?: boolean
          last_execution?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          identity_id: string
          agent_id: string | null
          recipient_address: string
          amount: string
          token_address: string
          proof_hash: string
          status: 'pending' | 'executed' | 'failed' | 'cancelled'
          scheduled_at: string | null
          executed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          identity_id: string
          agent_id?: string | null
          recipient_address: string
          amount: string
          token_address: string
          proof_hash: string
          status?: 'pending' | 'executed' | 'failed' | 'cancelled'
          scheduled_at?: string | null
          executed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          identity_id?: string
          agent_id?: string | null
          recipient_address?: string
          amount?: string
          token_address?: string
          proof_hash?: string
          status?: 'pending' | 'executed' | 'failed' | 'cancelled'
          scheduled_at?: string | null
          executed_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export type Tables = Database['public']['Tables']
export type PaymentIdentity = Tables['payment_identities']['Row']
export type AIAgent = Tables['ai_agents']['Row']
export type Payment = Tables['payments']['Row']
export type User = Tables['users']['Row']
