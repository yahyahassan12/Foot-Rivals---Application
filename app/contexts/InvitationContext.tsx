import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import AsyncStorage from '@react-native-async-storage/async-storage'

export type Invitation = {
  id: string
  bookingId: string
  senderId: string
  senderName: string
  recipientName: string
  recipientUserId: string | null
  status: 'pending' | 'accepted' | 'declined'
  createdAt: number
}

type InvitationContextType = {
  invitations: Invitation[]
  sendInvitation: (bookingId: string, recipientName: string) => Promise<void>
  getInvitationsForBooking: (bookingId: string) => Invitation[]
  getUserInvitations: (userId: string) => Invitation[]
  acceptInvitation: (invitationId: string) => Promise<void>
  declineInvitation: (invitationId: string) => Promise<void>
  searchUsersByName: (name: string) => Promise<Array<{ id: string; name: string; email: string }>>
}

const InvitationContext = createContext<InvitationContextType>({
  invitations: [],
  sendInvitation: async () => {},
  getInvitationsForBooking: () => [],
  getUserInvitations: () => [],
  acceptInvitation: async () => {},
  declineInvitation: async () => {},
  searchUsersByName: async () => [],
})

export function InvitationProvider({ children }: { children: React.ReactNode }) {
  const [invitations, setInvitations] = useState<Invitation[]>([])

  useEffect(() => {
    loadInvitations()
    
    // Subscribe to invitation changes
    const subscription = supabase
      .channel('invitations_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'invitations' },
        () => {
          loadInvitations()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const transformSupabaseInvitation = (dbInvitation: any): Invitation => {
    return {
      id: dbInvitation.id,
      bookingId: dbInvitation.booking_id,
      senderId: dbInvitation.sender_id,
      senderName: dbInvitation.sender_name,
      recipientName: dbInvitation.recipient_name,
      recipientUserId: dbInvitation.recipient_user_id,
      status: dbInvitation.status,
      createdAt: new Date(dbInvitation.created_at).getTime(),
    }
  }

  const loadInvitations = async () => {
    try {
      const { data, error } = await supabase
        .from('invitations')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error loading invitations from Supabase:', error)
        const saved = await AsyncStorage.getItem('invitations')
        if (saved) {
          setInvitations(JSON.parse(saved))
        }
        return
      }

      const transformedInvitations: Invitation[] = (data || []).map(transformSupabaseInvitation)
      setInvitations(transformedInvitations)
      
      await AsyncStorage.setItem('invitations', JSON.stringify(transformedInvitations))
    } catch (error) {
      console.error('Error loading invitations:', error)
      const saved = await AsyncStorage.getItem('invitations')
      if (saved) {
        setInvitations(JSON.parse(saved))
      }
    }
  }

  const searchUsersByName = async (name: string): Promise<Array<{ id: string; name: string; email: string }>> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, name, email')
        .ilike('name', `%${name}%`)
        .limit(10)

      if (error) {
        console.error('Error searching users:', error)
        return []
      }

      return (data || []).map(user => ({
        id: user.id,
        name: user.name || user.email,
        email: user.email || '',
      }))
    } catch (error) {
      console.error('Error searching users:', error)
      return []
    }
  }

  const sendInvitation = async (bookingId: string, recipientName: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Search for user by name
      const users = await searchUsersByName(recipientName)
      const recipientUser = users.find(u => 
        u.name.toLowerCase() === recipientName.toLowerCase()
      )

      // Save invitation to Supabase
      const { data, error } = await supabase
        .from('invitations')
        .insert({
          booking_id: bookingId,
          sender_id: user.id,
          sender_name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          recipient_name: recipientName,
          recipient_user_id: recipientUser?.id || null,
          status: 'pending',
        })
        .select()
        .single()

      if (error) {
        console.error('Error sending invitation to Supabase:', error)
        throw new Error(error.message || 'Failed to send invitation')
      }

      const newInvitation = transformSupabaseInvitation(data)
      const updatedInvitations = [...invitations, newInvitation]
      setInvitations(updatedInvitations)
      
      await AsyncStorage.setItem('invitations', JSON.stringify(updatedInvitations))
    } catch (error: any) {
      console.error('Error sending invitation:', error)
      throw error
    }
  }

  const acceptInvitation = async (invitationId: string) => {
    try {
      const { error } = await supabase
        .from('invitations')
        .update({ status: 'accepted' })
        .eq('id', invitationId)

      if (error) {
        console.error('Error accepting invitation:', error)
        throw error
      }

      const updatedInvitations = invitations.map(inv =>
        inv.id === invitationId ? { ...inv, status: 'accepted' as const } : inv
      )
      setInvitations(updatedInvitations)
      
      await AsyncStorage.setItem('invitations', JSON.stringify(updatedInvitations))
    } catch (error) {
      console.error('Error accepting invitation:', error)
      throw error
    }
  }

  const declineInvitation = async (invitationId: string) => {
    try {
      const { error } = await supabase
        .from('invitations')
        .update({ status: 'declined' })
        .eq('id', invitationId)

      if (error) {
        console.error('Error declining invitation:', error)
        throw error
      }

      const updatedInvitations = invitations.map(inv =>
        inv.id === invitationId ? { ...inv, status: 'declined' as const } : inv
      )
      setInvitations(updatedInvitations)
      
      await AsyncStorage.setItem('invitations', JSON.stringify(updatedInvitations))
    } catch (error) {
      console.error('Error declining invitation:', error)
      throw error
    }
  }

  const getInvitationsForBooking = (bookingId: string) => {
    return invitations.filter(inv => inv.bookingId === bookingId)
  }

  const getUserInvitations = (userId: string) => {
    return invitations.filter(inv => 
      inv.recipientUserId === userId && inv.status === 'pending'
    )
  }

  return (
    <InvitationContext.Provider value={{
      invitations,
      sendInvitation,
      getInvitationsForBooking,
      getUserInvitations,
      acceptInvitation,
      declineInvitation,
      searchUsersByName,
    }}>
      {children}
    </InvitationContext.Provider>
  )
}

export function useInvitations() {
  const context = useContext(InvitationContext)
  if (!context) {
    throw new Error('useInvitations must be used within an InvitationProvider')
  }
  return context
}

