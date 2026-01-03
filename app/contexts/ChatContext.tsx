import { createContext, useContext, useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase } from '../lib/supabase'

export type Message = {
  id: string
  bookingId: string
  userId: string
  userName: string
  text: string
  timestamp: number
}

type ChatContextType = {
  messages: Message[]
  sendMessage: (bookingId: string, userId: string, userName: string, text: string) => Promise<void>
  getMessagesForBooking: (bookingId: string) => Message[]
  getUnreadCount: (bookingId: string, userId: string) => number
  markAsRead: (bookingId: string, userId: string) => Promise<void>
}

const ChatContext = createContext<ChatContextType>({
  messages: [],
  sendMessage: async () => {},
  getMessagesForBooking: () => [],
  getUnreadCount: () => 0,
  markAsRead: async () => {},
})

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [readMessages, setReadMessages] = useState<Record<string, string[]>>({})  // bookingId -> userIds

  useEffect(() => {
    loadMessages()
    
    // Subscribe to new messages in real-time
    const subscription = supabase
      .channel('messages_changes')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const newMessage = transformSupabaseMessage(payload.new as any)
          setMessages(prev => [...prev, newMessage])
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const transformSupabaseMessage = (dbMessage: any): Message => {
    return {
      id: dbMessage.id,
      bookingId: dbMessage.booking_id,
      userId: dbMessage.user_id,
      userName: dbMessage.user_name,
      text: dbMessage.text,
      timestamp: new Date(dbMessage.created_at).getTime(),
    }
  }

  const loadMessages = async () => {
    try {
      // Load from Supabase
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error loading messages from Supabase:', error)
        // Fallback to AsyncStorage
        const saved = await AsyncStorage.getItem('chat_messages')
        if (saved) {
          setMessages(JSON.parse(saved))
        }
        return
      }

      // Transform Supabase data to Message format
      const transformedMessages: Message[] = (data || []).map(transformSupabaseMessage)
      setMessages(transformedMessages)
      
      // Cache in AsyncStorage
      await AsyncStorage.setItem('chat_messages', JSON.stringify(transformedMessages))
    } catch (error) {
      console.error('Error loading messages:', error)
      // Fallback to AsyncStorage
      const saved = await AsyncStorage.getItem('chat_messages')
      if (saved) {
        setMessages(JSON.parse(saved))
      }
    }
  }

  const sendMessage = async (bookingId: string, userId: string, userName: string, text: string) => {
    try {
      if (!bookingId || !userId || !text.trim()) {
        throw new Error('Missing required fields for message')
      }

      console.log('Sending message:', { bookingId, userId, userName, text: text.substring(0, 50) })

      // Save to Supabase
      const { data, error } = await supabase
        .from('messages')
        .insert({
          booking_id: bookingId,
          user_id: userId,
          user_name: userName,
          text: text.trim(),
        })
        .select()
        .single()

      if (error) {
        console.error('Error saving message to Supabase:', {
          error,
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
          bookingId,
          userId
        })
        throw new Error(error.message || 'Failed to send message')
      }

      if (!data) {
        throw new Error('No data returned from Supabase')
      }

      console.log('Message saved successfully:', data.id)

      // Transform to Message format
      const newMessage = transformSupabaseMessage(data)
      const updatedMessages = [...messages, newMessage]
      setMessages(updatedMessages)
      
      // Cache in AsyncStorage
      await AsyncStorage.setItem('chat_messages', JSON.stringify(updatedMessages))
    } catch (error: any) {
      console.error('Error sending message:', error)
      throw error
    }
  }

  const getMessagesForBooking = (bookingId: string) => {
    return messages
      .filter(m => m.bookingId === bookingId)
      .sort((a, b) => a.timestamp - b.timestamp)
  }

  const getUnreadCount = (bookingId: string, userId: string) => {
    const bookingMessages = messages.filter(m => m.bookingId === bookingId)
    const readMessageIds = readMessages[bookingId] || []
    return bookingMessages.filter(m => 
      m.userId !== userId && !readMessageIds.includes(m.id)
    ).length
  }

  const markAsRead = async (bookingId: string, userId: string) => {
    const bookingMessages = messages.filter(m => m.bookingId === bookingId)
    const messageIds = bookingMessages.map(m => m.id)
    
    const updatedReadMessages = {
      ...readMessages,
      [bookingId]: messageIds
    }
    
    await AsyncStorage.setItem('read_messages', JSON.stringify(updatedReadMessages))
    setReadMessages(updatedReadMessages)
  }

  return (
    <ChatContext.Provider value={{ 
      messages, 
      sendMessage, 
      getMessagesForBooking,
      getUnreadCount,
      markAsRead
    }}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
} 