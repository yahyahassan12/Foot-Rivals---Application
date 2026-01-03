import { Stack } from 'expo-router'
import { BookingProvider } from './contexts/BookingContext'
import { AuthProvider } from './contexts/AuthContext'
import { ChatProvider } from './contexts/ChatContext'
import { InvitationProvider } from './contexts/InvitationContext'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { testStorage } from './lib/storage'

export default function RootLayout() {
  useEffect(() => {
    testStorage().then(success => {
      if (!success) {
        console.error('AsyncStorage is not working properly')
      } else {
        console.log('AsyncStorage is working properly')
      }
    })
  }, [])

  return (
    <AuthProvider>
      <BookingProvider>
        <ChatProvider>
          <InvitationProvider>
            <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: 'white' },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen 
              name="pitch" 
              options={{ 
                headerShown: false,
              }} 
            />
            <Stack.Screen 
              name="booking/[id]" 
              options={{ 
                headerShown: false,
              }} 
            />
            <Stack.Screen 
              name="chat/[bookingId]" 
              options={{ 
                headerShown: false,
                presentation: 'modal'
              }} 
            />
            <Stack.Screen 
              name="notifications" 
              options={{ 
                headerShown: false,
              }} 
            />
            <Stack.Screen 
              name="admin" 
              options={{ 
                headerShown: false,
              }} 
            />
          </Stack>
          </InvitationProvider>
        </ChatProvider>
      </BookingProvider>
    </AuthProvider>
  )
} 