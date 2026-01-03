import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native'
import { useAuth } from './contexts/AuthContext'
import { useInvitations } from './contexts/InvitationContext'
import { useBookings } from './contexts/BookingContext'
import { PageHeader } from './components/PageHeader'
import { theme } from './styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { useState } from 'react'

export default function NotificationsScreen() {
  const { user } = useAuth()
  const { invitations, getUserInvitations, acceptInvitation, declineInvitation } = useInvitations()
  const { getBookingById, joinGame } = useBookings()
  const [processingId, setProcessingId] = useState<string | null>(null)

  const userInvitations = user ? getUserInvitations(user.id) : []

  const handleAcceptInvitation = async (invitationId: string, bookingId: string) => {
    if (!user) {
      Alert.alert('Error', 'Please log in to accept invitations')
      return
    }

    setProcessingId(invitationId)
    try {
      const booking = getBookingById(bookingId)
      if (!booking) {
        throw new Error('Booking not found')
      }

      // Check if game is full
      if (booking.joinedPlayers.length >= booking.maxPlayers) {
        Alert.alert('Error', 'This game is full')
        await declineInvitation(invitationId)
        return
      }

      // Join the game
      await joinGame(
        bookingId,
        user.id,
        user.user_metadata?.name || user.email?.split('@')[0] || 'User'
      )

      // Accept the invitation
      await acceptInvitation(invitationId)
      
      Alert.alert(
        'Success',
        `You've joined ${booking.pitchName}!`,
        [
          {
            text: 'View Booking',
            onPress: () => {
              router.push(`/booking/${bookingId}`)
            }
          },
          { text: 'OK' }
        ]
      )
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to accept invitation')
    } finally {
      setProcessingId(null)
    }
  }

  const handleDeclineInvitation = async (invitationId: string) => {
    Alert.alert(
      'Decline Invitation',
      'Are you sure you want to decline this invitation?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: async () => {
            try {
              await declineInvitation(invitationId)
            } catch (error) {
              Alert.alert('Error', 'Failed to decline invitation')
            }
          }
        }
      ]
    )
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <PageHeader title="Notifications" />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Please log in to view notifications</Text>
          <Pressable 
            style={styles.loginButton}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.loginButtonText}>Log In</Text>
          </Pressable>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <PageHeader title="Notifications" />
      <ScrollView style={styles.content}>
        {userInvitations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-outline" size={64} color={theme.colors.text.secondary} />
            <Text style={styles.emptyText}>No new notifications</Text>
            <Text style={styles.emptySubtext}>You'll see invitations here when you receive them</Text>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Pending Invitations ({userInvitations.length})</Text>
            {userInvitations.map((invitation) => {
              const booking = getBookingById(invitation.bookingId)
              if (!booking) return null

              const isProcessing = processingId === invitation.id

              return (
                <View key={invitation.id} style={styles.invitationCard}>
                  <View style={styles.invitationHeader}>
                    <View style={styles.invitationIcon}>
                      <Ionicons name="mail-outline" size={24} color={theme.colors.primary} />
                    </View>
                    <View style={styles.invitationInfo}>
                      <Text style={styles.invitationTitle}>
                        Invitation from {invitation.senderName}
                      </Text>
                      <Text style={styles.invitationTime}>
                        {new Date(invitation.createdAt).toLocaleDateString()} at{' '}
                        {new Date(invitation.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.bookingDetails}>
                    <Text style={styles.bookingTitle}>{booking.pitchName}</Text>
                    <View style={styles.bookingRow}>
                      <Ionicons name="calendar" size={16} color={theme.colors.text.secondary} />
                      <Text style={styles.bookingText}>{booking.date}</Text>
                    </View>
                    <View style={styles.bookingRow}>
                      <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
                      <Text style={styles.bookingText}>{booking.time} ({booking.duration}h)</Text>
                    </View>
                    {booking.isPublic && (
                      <View style={styles.bookingRow}>
                        <Ionicons name="people" size={16} color={theme.colors.text.secondary} />
                        <Text style={styles.bookingText}>
                          {booking.joinedPlayers.length}/{booking.maxPlayers} players
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.invitationActions}>
                    <Pressable
                      style={[styles.actionButton, styles.declineButton]}
                      onPress={() => handleDeclineInvitation(invitation.id)}
                      disabled={isProcessing}
                    >
                      <Ionicons name="close" size={20} color="#DC2626" />
                      <Text style={styles.declineButtonText}>Decline</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.actionButton, styles.acceptButton]}
                      onPress={() => handleAcceptInvitation(invitation.id, invitation.bookingId)}
                      disabled={isProcessing || booking.joinedPlayers.length >= booking.maxPlayers}
                    >
                      <Ionicons name="checkmark" size={20} color="white" />
                      <Text style={styles.acceptButtonText}>
                        {isProcessing ? 'Processing...' : 'Accept'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              )
            })}
          </>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl * 2,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: theme.spacing.lg,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: 12,
    marginTop: theme.spacing.lg,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  invitationCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  invitationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  invitationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  invitationInfo: {
    flex: 1,
  },
  invitationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  invitationTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  bookingDetails: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  bookingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  bookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: 4,
  },
  bookingText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  invitationActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: 12,
    gap: 8,
  },
  declineButton: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  declineButtonText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '600',
  },
  acceptButton: {
    backgroundColor: '#10B981',
  },
  acceptButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
})

