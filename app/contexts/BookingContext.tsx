import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { Alert } from 'react-native'
import { supabase } from '../lib/supabase'

const PITCH_IMAGES = {
  '1': require('../../assets/pitch1.png'),
  '2': require('../../assets/pitch2.png'),
  '3': require('../../assets/pitch3.png'),
} as const

export type Booking = {
  id: string
  userId: string
  pitchId: string
  pitchName: string
  date: string | Date
  time: string
  duration: number
  image: number | { uri: string }  // Update to handle both require() and URI
  status: 'upcoming' | 'completed'
  isPublic: boolean
  playerCount: number
  joinedPlayers: {
    userId: string
    name: string
  }[]
  maxPlayers: number
  rating?: number
  hasRated?: boolean
  hostName: string
}

export const BookingContext = createContext<{
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  addBooking: (booking: Omit<Booking, 'id' | 'status'>) => Promise<void>;
  cancelBooking: (bookingId: string) => Promise<void>;
  getUserBookings: (userId: string) => Booking[];
  markAsCompleted: (bookingId: string) => Promise<void>;
  joinGame: (bookingId: string, userId: string, userName: string) => Promise<void>;
  leaveGame: (bookingId: string, userId: string) => Promise<void>;
  getBookingById: (bookingId: string) => Booking | undefined;
  ratePitch: (bookingId: string, rating: number) => Promise<void>;
  isTimeSlotAvailable: (pitchId: string, date: string, time: string, duration: number) => boolean;
}>({
  bookings: [],
  setBookings: () => {},
  addBooking: async () => {},
  cancelBooking: async () => {},
  getUserBookings: () => [],
  markAsCompleted: async () => {},
  joinGame: async () => {},
  leaveGame: async () => {},
  getBookingById: () => undefined,
  ratePitch: async () => {},
  isTimeSlotAvailable: () => true,
})

const STORAGE_KEY = 'foot_bookings'

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([])

  useEffect(() => {
    loadBookings()
    
    // Subscribe to booking changes
    const subscription = supabase
      .channel('bookings_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'bookings' },
        () => {
          loadBookings()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const loadBookings = async () => {
    try {
      // Load from Supabase
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('date', { ascending: true })
        .order('time', { ascending: true })

      if (error) {
        console.error('Error loading bookings from Supabase:', error)
        // Fallback to AsyncStorage
        const savedBookings = await AsyncStorage.getItem(STORAGE_KEY)
        if (savedBookings) {
          setBookings(JSON.parse(savedBookings))
        }
        return
      }

      // Transform Supabase data to Booking format
      const transformedBookings: Booking[] = (data || []).map((b: any) => ({
        id: b.id,
        userId: b.user_id,
        pitchId: b.pitch_id,
        pitchName: b.pitch_name,
        date: b.date,
        time: b.time,
        duration: b.duration,
        status: b.status === 'completed' ? 'completed' : 'upcoming',
        isPublic: b.is_public || false,
        playerCount: b.player_count || 0,
        joinedPlayers: b.joined_players || [],
        maxPlayers: b.max_players || 0,
        rating: b.rating,
        hasRated: b.has_rated || false,
        hostName: b.host_name || 'User',
        image: pitchIdToImage(b.pitch_id),
      }))

      setBookings(transformedBookings)
      
      // Also save to AsyncStorage as cache
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(transformedBookings))
    } catch (error) {
      console.error('Error loading bookings:', error)
      // Fallback to AsyncStorage
      const savedBookings = await AsyncStorage.getItem(STORAGE_KEY)
      if (savedBookings) {
        setBookings(JSON.parse(savedBookings))
      }
    }
  }

  const pitchIdToImage = (pitchId: string): number => {
    const pitchImages: Record<string, number> = {
      '1': require('../../assets/pitch1.png'),
      '2': require('../../assets/pitch2.png'),
      '3': require('../../assets/pitch3.png'),
    }
    return pitchImages[pitchId] || pitchImages['1']
  }

  const saveBookings = async (newBookings: Booking[]) => {
    try {
      const bookingsString = JSON.stringify(newBookings)
      await AsyncStorage.setItem(STORAGE_KEY, bookingsString)
      setBookings(newBookings)
    } catch (error) {
      console.error('Error saving bookings:', error)
      Alert.alert('Error', 'Failed to save booking')
      throw error
    }
  }

  const addBooking = async (booking: Omit<Booking, 'id' | 'status'>) => {
    try {
      // Format date for database (YYYY-MM-DD)
      // Handle both Date objects and date strings
      let bookingDate: Date
      if (booking.date instanceof Date) {
        bookingDate = booking.date
      } else {
        bookingDate = new Date(booking.date)
      }
      const formattedDate = `${bookingDate.getFullYear()}-${String(bookingDate.getMonth() + 1).padStart(2, '0')}-${String(bookingDate.getDate()).padStart(2, '0')}`

      // Save to Supabase
      const { data, error } = await supabase
        .from('bookings')
        .insert({
          user_id: booking.userId,
          pitch_id: booking.pitchId,
          pitch_name: booking.pitchName,
          date: formattedDate,
          time: booking.time,
          duration: booking.duration,
          status: 'upcoming',
          is_public: booking.isPublic,
          player_count: booking.playerCount,
          max_players: booking.maxPlayers,
          joined_players: booking.joinedPlayers,
          host_name: booking.hostName,
        })
        .select()
        .single()

      if (error) {
        console.error('Error saving booking to Supabase:', error)
        throw new Error(error.message || 'Failed to save booking')
      }

      // Transform to Booking format
      const newBooking: Booking = {
        id: data.id,
        userId: data.user_id,
        pitchId: data.pitch_id,
        pitchName: data.pitch_name,
        date: data.date,
        time: data.time,
        duration: data.duration,
        status: data.status === 'completed' ? 'completed' : 'upcoming',
        isPublic: data.is_public || false,
        playerCount: data.player_count || 0,
        joinedPlayers: data.joined_players || [],
        maxPlayers: data.max_players || 0,
        rating: data.rating,
        hasRated: data.has_rated || false,
        hostName: data.host_name || 'User',
        image: pitchIdToImage(data.pitch_id),
      }

      const updatedBookings = [...bookings, newBooking]
      setBookings(updatedBookings)
      
      // Cache in AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBookings))
    } catch (error: any) {
      console.error('Error adding booking:', error)
      throw new Error(error.message || 'Failed to add booking')
    }
  }

  const cancelBooking = async (bookingId: string) => {
    try {
      // Delete from Supabase
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', bookingId)

      if (error) {
        console.error('Error deleting booking from Supabase:', error)
        throw error
      }

      const updatedBookings = bookings.filter(b => b.id !== bookingId)
      setBookings(updatedBookings)
      
      // Update cache
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBookings))
    } catch (error) {
      console.error('Error canceling booking:', error)
      throw error
    }
  }

  const markAsCompleted = async (bookingId: string) => {
    try {
      // Update in Supabase
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'completed' })
        .eq('id', bookingId)

      if (error) {
        console.error('Error updating booking in Supabase:', error)
        throw error
      }

      const updatedBookings = bookings.map(booking =>
        booking.id === bookingId
          ? { ...booking, status: 'completed' as const }
          : booking
      )
      setBookings(updatedBookings)
      
      // Update cache
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBookings))
    } catch (error) {
      console.error('Error marking booking as completed:', error)
      throw new Error('Failed to update booking status')
    }
  }

  const joinGame = async (bookingId: string, userId: string, userName: string) => {
    try {
      const booking = bookings.find(b => b.id === bookingId)
      if (!booking) {
        throw new Error('Booking not found')
      }

      // Check if there are spots available
      if (booking.joinedPlayers.length >= booking.maxPlayers) {
        throw new Error('Game is full')
      }

      // Check if user hasn't already joined
      if (booking.joinedPlayers.some(p => p.userId === userId)) {
        throw new Error('You have already joined this game')
      }

      const updatedJoinedPlayers = [...booking.joinedPlayers, { userId, name: userName }]

      // Update in Supabase
      const { error } = await supabase
        .from('bookings')
        .update({ joined_players: updatedJoinedPlayers })
        .eq('id', bookingId)

      if (error) {
        console.error('Error updating booking in Supabase:', error)
        throw error
      }

      const updatedBookings = bookings.map(booking =>
        booking.id === bookingId
          ? {
              ...booking,
              joinedPlayers: updatedJoinedPlayers,
            }
          : booking
      )

      setBookings(updatedBookings)
      
      // Update cache
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBookings))
    } catch (error) {
      console.error('Error joining game:', error)
      throw error
    }
  }

  const leaveGame = async (bookingId: string, userId: string) => {
    try {
      const updatedJoinedPlayers = bookings
        .find(b => b.id === bookingId)
        ?.joinedPlayers.filter(p => p.userId !== userId) || []

      // Update in Supabase
      const { error } = await supabase
        .from('bookings')
        .update({ joined_players: updatedJoinedPlayers })
        .eq('id', bookingId)

      if (error) {
        console.error('Error updating booking in Supabase:', error)
        throw error
      }

      const updatedBookings = bookings.map(booking =>
        booking.id === bookingId
          ? { ...booking, joinedPlayers: updatedJoinedPlayers }
          : booking
      )
      
      setBookings(updatedBookings)
      
      // Update cache
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBookings))
    } catch (error) {
      console.error('Error leaving game:', error)
      throw new Error('Failed to leave game')
    }
  }

  const getUserBookings = (userId: string) => {
    return bookings
      .filter(booking => 
        (booking.userId === userId || booking.joinedPlayers.some(p => p.userId === userId)) &&
        booking.status === 'upcoming'
      )
      .sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time}`)
        const dateB = new Date(`${b.date} ${b.time}`)
        return dateA.getTime() - dateB.getTime()
      })
  }

  const getBookingById = (bookingId: string) => {
    return bookings.find(b => b.id === bookingId)
  }

  const ratePitch = async (bookingId: string, rating: number) => {
    try {
      // Update in Supabase
      const { error } = await supabase
        .from('bookings')
        .update({ rating, has_rated: true })
        .eq('id', bookingId)

      if (error) {
        console.error('Error updating rating in Supabase:', error)
        throw error
      }

      const updatedBookings = bookings.map(booking =>
        booking.id === bookingId
          ? { ...booking, rating, hasRated: true }
          : booking
      )
      
      setBookings(updatedBookings)
      
      // Update cache
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBookings))
    } catch (error) {
      console.error('Error rating pitch:', error)
      throw new Error('Failed to rate pitch')
    }
  }

  const isTimeSlotAvailable = (pitchId: string, date: string, time: string, duration: number = 1) => {
    // Normalize date format (handle different formats)
    const normalizeDate = (dateStr: string): string => {
      try {
        const date = new Date(dateStr)
        return date.toLocaleDateString()
      } catch {
        return dateStr
      }
    }

    const normalizedDate = normalizeDate(date)
    
    // Convert the requested time to minutes for easier comparison
    const [hours, minutes] = time.split(':').map(Number)
    const requestedStartTime = hours * 60 + minutes
    const requestedEndTime = requestedStartTime + (duration * 60)

    return !bookings.some(booking => {
      const bookingDate = normalizeDate(booking.date)
      if (booking.pitchId !== pitchId || bookingDate !== normalizedDate || booking.status !== 'upcoming') {
        return false
      }

      // Convert existing booking time to minutes
      const [bookingHours, bookingMinutes] = booking.time.split(':').map(Number)
      const bookingStartTime = bookingHours * 60 + bookingMinutes
      const bookingEndTime = bookingStartTime + (booking.duration * 60)

      // Check if there's any overlap between the time slots
      return (
        (requestedStartTime >= bookingStartTime && requestedStartTime < bookingEndTime) ||
        (requestedEndTime > bookingStartTime && requestedEndTime <= bookingEndTime) ||
        (requestedStartTime <= bookingStartTime && requestedEndTime >= bookingEndTime)
      )
    })
  }

  const checkAndUpdateBookingStatus = useCallback(() => {
    const now = new Date()
    const updatedBookings = bookings.map(booking => {
      const bookingDate = new Date(`${booking.date} ${booking.time}`)
      const bookingEndTime = new Date(bookingDate.getTime() + (booking.duration * 60 * 60 * 1000))
      
      if (booking.status === 'upcoming' && now > bookingEndTime) {
        return { ...booking, status: 'completed' }
      }
      return booking
    })

    if (JSON.stringify(updatedBookings) !== JSON.stringify(bookings)) {
      saveBookings(updatedBookings)
      setBookings(updatedBookings)
    }
  }, [bookings])

  useEffect(() => {
    checkAndUpdateBookingStatus()
    const interval = setInterval(checkAndUpdateBookingStatus, 60000) // Check every minute
    return () => clearInterval(interval)
  }, [checkAndUpdateBookingStatus])

  return (
    <BookingContext.Provider
      value={{
        bookings,
        setBookings,
        addBooking,
        cancelBooking,
        getUserBookings,
        markAsCompleted,
        joinGame,
        leaveGame,
        getBookingById,
        ratePitch,
        isTimeSlotAvailable,
      }}
    >
      {children}
    </BookingContext.Provider>
  )
}

export function useBookings() {
  const context = useContext(BookingContext)
  if (context === undefined) {
    throw new Error('useBookings must be used within a BookingProvider')
  }
  return context
}