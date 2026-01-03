import { View, Text, StyleSheet, TextInput, Pressable, FlatList, KeyboardAvoidingView, Platform, Alert } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useState, useEffect } from 'react'
import { useChat, Message } from '../contexts/ChatContext'
import { useAuth } from '../contexts/AuthContext'
import { useBookings } from '../contexts/BookingContext'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { PageHeader } from '../components/PageHeader'

const ParticipantsList = ({ booking }: { booking: Booking }) => {
  const [showParticipants, setShowParticipants] = useState(false)
  const { user } = useAuth()

  // Helper function to get display name
  const getDisplayName = (userId: string, defaultName: string) => {
    if (userId === user?.id) {
      return user.user_metadata?.name || defaultName
    }
    return defaultName
  }

  return (
    <View style={styles.participantsContainer}>
      <Pressable 
        style={styles.participantsHeader}
        onPress={() => setShowParticipants(!showParticipants)}
      >
        <View style={styles.participantsHeaderLeft}>
          <Ionicons name="people" size={20} color={theme.colors.primary} />
          <Text style={styles.participantsTitle}>
            Participants ({booking.joinedPlayers.length + 1})
          </Text>
        </View>
        <Ionicons 
          name={showParticipants ? "chevron-up" : "chevron-down"} 
          size={20} 
          color={theme.colors.text.secondary} 
        />
      </Pressable>

      {showParticipants && (
        <View style={styles.participantsList}>
          {/* Host */}
          <View style={styles.participantItem}>
            <View style={styles.participantInfo}>
              <Text style={styles.participantName}>
                {getDisplayName(booking.userId, booking.hostName)}
              </Text>
              <View style={styles.hostBadge}>
                <Text style={styles.hostBadgeText}>Host</Text>
              </View>
            </View>
          </View>

          {/* Joined Players */}
          {booking.joinedPlayers.map((player) => (
            <View key={player.userId} style={styles.participantItem}>
              <Text style={styles.participantName}>
                {getDisplayName(player.userId, player.name)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

export default function ChatScreen() {
  const { bookingId } = useLocalSearchParams()
  const { messages, sendMessage, getMessagesForBooking, markAsRead } = useChat()
  const { user } = useAuth()
  const { getBookingById } = useBookings()
  const [newMessage, setNewMessage] = useState('')
  
  const booking = getBookingById(bookingId as string)
  const chatMessages = getMessagesForBooking(bookingId as string)

  // Add access control
  const hasAccess = booking && user?.id && (
    booking.userId === user.id || // is host
    booking.joinedPlayers?.some(player => player.userId === user.id) // has joined
  )

  useEffect(() => {
    if (!hasAccess) {
      Alert.alert(
        'Access Denied',
        'You must join this game to access the chat',
        [{ text: 'OK', onPress: () => router.back() }]
      )
    }
  }, [hasAccess])

  if (!hasAccess) {
    return null
  }

  useEffect(() => {
    if (user?.id) {
      markAsRead(bookingId as string, user.id)
    }
  }, [bookingId, user?.id, messages])

  const handleSend = async () => {
    if (!user || !newMessage.trim()) return
    
    try {
      await sendMessage(
        bookingId as string,
        user.id,
        user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        newMessage.trim()
      )
      setNewMessage('')
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Failed to send message. Please try again.'
      )
    }
  }

  const renderMessage = ({ item }: { item: Message }) => {
    const isMyMessage = item.userId === user?.id
    const displayName = isMyMessage ? 
      (user.user_metadata?.name || item.userName) : 
      item.userName
    
    return (
      <View style={[
        styles.messageContainer,
        isMyMessage ? styles.myMessage : styles.otherMessage
      ]}>
        {!isMyMessage && (
          <Text style={styles.userName}>{displayName}</Text>
        )}
        <Text style={[
          styles.messageText,
          isMyMessage ? styles.myMessageText : styles.otherMessageText
        ]}>
          {item.text}
        </Text>
        <Text style={[
          styles.timestamp,
          isMyMessage ? styles.myTimestamp : styles.otherTimestamp
        ]}>
          {new Date(item.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <PageHeader 
        title={`Chat - ${booking?.pitchName}`}
        leftButton={{
          icon: 'close',
          onPress: () => router.back()
        }}
      />
      
      {booking && <ParticipantsList booking={booking} />}
      
      <FlatList
        data={chatMessages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.messagesList}
        inverted={false}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        style={styles.inputContainer}
      >
        <TextInput
          style={styles.input}
          value={newMessage}
          onChangeText={setNewMessage}
          placeholder="Type a message..."
          multiline
        />
        <Pressable 
          style={styles.sendButton} 
          onPress={handleSend}
          disabled={!newMessage.trim()}
        >
          <Ionicons 
            name="send" 
            size={24} 
            color={newMessage.trim() ? theme.colors.primary : theme.colors.text.secondary} 
          />
        </Pressable>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  messagesList: {
    padding: theme.spacing.md,
  },
  messageContainer: {
    maxWidth: '80%',
    marginVertical: 4,
    padding: theme.spacing.md,
    borderRadius: 16,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: theme.colors.primary,
    borderBottomRightRadius: 4,
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  userName: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  messageText: {
    fontSize: 16,
  },
  myMessageText: {
    color: 'white',
  },
  otherMessageText: {
    color: theme.colors.text.primary,
  },
  timestamp: {
    fontSize: 10,
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  myTimestamp: {
    color: 'rgba(255,255,255,0.7)',
  },
  otherTimestamp: {
    color: theme.colors.text.secondary,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: 'white',
  },
  input: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderRadius: 20,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 8,
    marginRight: theme.spacing.sm,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  participantsContainer: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  participantsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
  },
  participantsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  participantsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  participantsList: {
    padding: theme.spacing.md,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  participantName: {
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  hostBadge: {
    backgroundColor: theme.colors.primary + '20',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  hostBadgeText: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '500',
  },
}) 