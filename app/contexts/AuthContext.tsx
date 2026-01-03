import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Session, User } from '@supabase/supabase-js'
import { Alert } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'

export const AuthContext = createContext<{
  user: User | null;
  session: Session | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  updateUserProfile: (updates: { name?: string }) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  setUser: (user: User | null) => void;
}>({
  user: null,
  session: null,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  isLoading: true,
  updateUserProfile: async () => {},
  changePassword: async () => {},
  setUser: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load initial session and user
  useEffect(() => {
    let mounted = true

    // First, check Supabase session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return
      
      setSession(session)
      setUser(session?.user ?? null)
      
      // Only if there's no valid session, clear AsyncStorage user data
      if (!session?.user) {
        AsyncStorage.removeItem('user').catch(console.error)
      }
      
      setIsLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      
      setSession(session)
      setUser(session?.user ?? null)
      
      // Clear AsyncStorage if user logs out
      if (!session?.user) {
        AsyncStorage.removeItem('user').catch(console.error)
      }
      
      setIsLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const updateUserProfile = async (updates: { name?: string }) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: updates
      })

      if (error) throw error

      // Update the local user state
      if (data.user) {
        setUser(data.user)
      }

      return data
    } catch (error) {
      console.error('Error updating profile:', error)
      throw error
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error

      // Set user and session after successful login
      if (data.user) {
        setUser(data.user)
        setSession(data.session)
        // Ensure loading state is updated
        setIsLoading(false)
      }
    } catch (error) {
      console.error('Error logging in:', error)
      throw error
    }
  }

  const logout = async () => {
    try {
      await supabase.auth.signOut()
      await AsyncStorage.removeItem('user').catch(console.error)  // Clear saved user data
      setUser(null)
      setSession(null)
    } catch (error) {
      console.error('Error logging out:', error)
      throw error
    }
  }

  const signup = async (email: string, password: string, name: string) => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name
          }
        }
      })
      if (error) throw error
      
      setSession(data.session)
      setUser(data.user)
    } catch (error) {
      console.error('Signup error:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const changePassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) throw error

      // Optional: Update the session after password change
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)
      
    } catch (error: any) {
      console.error('Error changing password:', error)
      throw new Error(error.message || 'Failed to change password')
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      session,
      login,
      signup,
      logout,
      isLoading,
      updateUserProfile,
      changePassword,
      setUser,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
} 