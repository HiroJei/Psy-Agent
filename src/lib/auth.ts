import { supabase } from './supabase'
import { useStore } from '@/store/store'

export interface AuthUser {
  id: string
  email: string
  walletAddress: string
}

export async function signIn(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    if (error) throw error
    
    // Get user profile
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single()
    
    if (profile) {
      useStore.getState().setUser({
        id: profile.id,
        email: profile.email,
        walletAddress: profile.wallet_address,
      })
    }
    
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

export async function signUp(email: string, password: string, walletAddress: string) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    
    if (error) throw error
    
    // Create user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: data.user?.id,
        email,
        wallet_address: walletAddress,
      })
    
    if (profileError) {
      const msg = (profileError as any)?.message || ''
      if (msg.includes('users_wallet_address_key') || msg.includes('duplicate key value')) {
        throw new Error('Wallet address already in use')
      }
      throw profileError
    }
    
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    
    useStore.getState().setUser(null)
    return { success: true }
  } catch (error) {
    return { success: false, error }
  }
}

export async function getCurrentUser() {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return null
    
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()
    
    return profile
  } catch (error) {
    console.error('Error getting current user:', error)
    return null
  }
}

export async function updateUserProfile(updates: Partial<AuthUser>) {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('No authenticated user')
    
    const { error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', user.id)
    
    if (error) throw error
    
    return { success: true }
  } catch (error) {
    return { success: false, error }
  }
}
