import React from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Alert } from 'react-native'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useBookings } from '../contexts/BookingContext'
import { useAuth } from '../contexts/AuthContext'
import { router } from 'expo-router'
import { Booking } from '../contexts/BookingContext'
import { PageHeader } from '../components/PageHeader'
import { useChat } from '../contexts/ChatContext'

export default function TeamUpScreen() {
  const { bookings, joinGame, leaveGame, setBookings } = useBookings()
  const { user } = useAuth()
  const { getUnreadCount } = useChat()

  // Updated filter to show all public games except ones you've already joined
  const availableGames = bookings.filter(booking => 
    booking.isPublic && 
    booking.status === 'upcoming' &&
    booking.userId !== user?.id &&
    !booking.joinedPlayers?.some(player => player.userId === user?.id) &&
    (booking.joinedPlayers?.length ?? 0) < (booking.maxPlayers ?? booking.playerCount ?? 10)
  )

  // Games you've joined
  const myJoinedGames = bookings.filter(booking =>
    booking.isPublic &&
    booking.status === 'upcoming' &&
    (
      booking.userId === user?.id ||
      booking.joinedPlayers?.some(player => player.userId === user?.id)
    )
  )

  const canAccessChat = (booking: Booking, userId?: string) => {
    if (!userId) return false
    
    // Allow if user is the host
    if (booking.userId === userId) return true
    
    // Allow if user has joined the game
    return booking.joinedPlayers?.some(player => player.userId === userId) || false
  }

  const handleJoinGame = async (booking: Booking) => {
    if (!user) {
      Alert.alert(
        'Login Required',
        'Please log in first to join a game',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Log In', 
            onPress: () => router.push('/login')
          }
        ]
      )
      return
    }

    const spotsLeft = booking.maxPlayers - (booking.joinedPlayers?.length ?? 0)
    if (spotsLeft <= 0) {
      Alert.alert('Error', 'This game is full')
      return
    }
    
    Alert.alert(
      'Join Game',
      `Join ${booking.pitchName}\n\nDate: ${booking.date}\nTime: ${booking.time}\n\n${spotsLeft} spots remaining`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Join Game',
          style: 'default',
          onPress: async () => {
            try {
              await joinGame(booking.id, user.id, user.user_metadata?.name || user.email)
              Alert.alert('Success', 'You have joined the game!')
              
              // Remove this game from available games if it's now full
              const updatedBooking = bookings.find(b => b.id === booking.id)
              if (updatedBooking && 
                  updatedBooking.joinedPlayers.length >= updatedBooking.maxPlayers) {
                const filteredBookings = bookings.filter(b => b.id !== booking.id)
                setBookings(filteredBookings)
              }
            } catch (error) {
              console.error('Error joining game:', error)
              Alert.alert('Error', 'Failed to join the game')
            }
          }
        }
      ]
    )
  }

  const handleLeaveGame = async (booking: Booking) => {
    if (!user) return

    Alert.alert(
      'Leave Game',
      'Are you sure you want to leave this game?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            try {
              await leaveGame(booking.id, user.id)
              Alert.alert('Success', 'You have left the game')
            } catch (error) {
              Alert.alert('Error', 'Failed to leave the game')
            }
          }
        }
      ]
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerSubtitle}>Available Games</Text>
            <Text style={styles.headerTitle}>Join other players' games</Text>
          </View>
        </View>
      </View>

      <ScrollView>
        {/* Available Games Section */}
        {availableGames.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people" size={48} color={theme.colors.text.secondary} />
            <Text style={styles.emptyStateText}>No public games available</Text>
            <Text style={styles.emptyStateSubtext}>Check back later or create your own game</Text>
          </View>
        ) : (
          <View style={styles.gamesList}>
            {availableGames.map((booking) => {
              const unreadCount = getUnreadCount(booking.id, user?.id || '')
              const hasAccess = canAccessChat(booking, user?.id)
              
              return (
                <Pressable 
                  key={booking.id} 
                  style={styles.gameCard}
                  onPress={() => handleJoinGame(booking)}
                  android_ripple={{ color: 'rgba(0,0,0,0.1)' }}
                >
                  <Image 
                    source={booking.image}
                    style={styles.pitchImage}
                    resizeMode="cover"
                  />
                  <View style={styles.gameInfo}>
                    <Text style={styles.pitchName}>{booking.pitchName}</Text>
                    
                    <View style={styles.detailsContainer}>
                      <View style={styles.detailRow}>
                        <Ionicons name="calendar" size={16} color={theme.colors.text.secondary} />
                        <Text style={styles.detailText}>{booking.date}</Text>
                      </View>
                      
                      <View style={styles.detailRow}>
                        <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
                        <Text style={styles.detailText}>
                          {booking.time} ({booking.duration}h)
                        </Text>
                      </View>

                      <View style={styles.detailRow}>
                        <Ionicons name="people" size={16} color={theme.colors.text.secondary} />
                        <Text style={styles.detailText}>
                          {`${booking.joinedPlayers?.length ?? 0}/${booking.maxPlayers} players joined`}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.spotsContainer}>
                      <Text style={[
                        styles.spotsText,
                        (booking.maxPlayers - (booking.joinedPlayers?.length ?? 0)) <= 2 && styles.spotsTextWarning
                      ]}>
                        {booking.maxPlayers - (booking.joinedPlayers?.length ?? 0)} {' '}
                        {booking.maxPlayers - (booking.joinedPlayers?.length ?? 0) === 1 ? 'spot' : 'spots'} left
                      </Text>
                      <Pressable 
                        style={[
                          styles.joinButton,
                          (booking.maxPlayers - (booking.joinedPlayers?.length ?? 0)) <= 0 && styles.joinButtonDisabled
                        ]}
                        onPress={() => handleJoinGame(booking)}
                        disabled={booking.maxPlayers - (booking.joinedPlayers?.length ?? 0) <= 0}
                      >
                        <Text style={styles.joinButtonText}>
                          {booking.maxPlayers - (booking.joinedPlayers?.length ?? 0) <= 0 ? 'Full' : 'Join Game'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                  {hasAccess && (
                    <View style={styles.buttonContainer}>
                      <Pressable 
                        style={styles.chatButton}
                        onPress={() => router.push(`/chat/${booking.id}`)}
                      >
                        <Ionicons name="chatbubble-outline" size={20} color={theme.colors.primary} />
                        <Text style={styles.chatButtonText}>Chat</Text>
                        {unreadCount > 0 && (
                          <View style={styles.badge}>
                            <Text style={styles.badgeText}>{unreadCount}</Text>
                          </View>
                        )}
                      </Pressable>
                    </View>
                  )}
                </Pressable>
              )
            })}
          </View>
        )}

        {/* My Joined Games Section */}
        {myJoinedGames.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Joined Games</Text>
              <Text style={styles.sectionSubtitle}>Games you're participating in</Text>
            </View>

            <View style={styles.gamesList}>
              {myJoinedGames.map((booking) => {
                const unreadCount = getUnreadCount(booking.id, user?.id || '')
                return (
                  <View key={booking.id} style={styles.gameCard}>
                    <Image 
                      source={booking.image}
                      style={styles.pitchImage}
                      resizeMode="cover"
                    />
                    <View style={styles.gameInfo}>
                      <Text style={styles.pitchName}>{booking.pitchName}</Text>
                      
                      <View style={styles.detailRow}>
                        <Ionicons name="calendar" size={16} color={theme.colors.text.secondary} />
                        <Text style={styles.detailText}>{booking.date}</Text>
                      </View>
                      
                      <View style={styles.detailRow}>
                        <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
                        <Text style={styles.detailText}>
                          {booking.time} ({booking.duration}h)
                        </Text>
                      </View>

                      <View style={styles.detailRow}>
                        <Ionicons name="people" size={16} color={theme.colors.text.secondary} />
                        <Text style={styles.detailText}>
                          {`${booking.joinedPlayers?.length ?? 0}/${booking.maxPlayers ?? booking.playerCount ?? 10} players joined`}
                        </Text>
                      </View>

                      <View style={styles.buttonContainer}>
                        <Pressable 
                          style={styles.chatButton}
                          onPress={() => router.push(`/chat/${booking.id}`)}
                        >
                          <Ionicons name="chatbubble-outline" size={20} color={theme.colors.primary} />
                          <Text style={styles.chatButtonText}>Chat</Text>
                          {unreadCount > 0 && (
                            <View style={styles.badge}>
                              <Text style={styles.badgeText}>{unreadCount}</Text>
                            </View>
                          )}
                        </Pressable>
                        <Pressable 
                          style={styles.leaveButton}
                          onPress={() => handleLeaveGame(booking)}
                        >
                          <Text style={styles.leaveButtonText}>Leave Game</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                )
              })}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F0E9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    paddingTop: 40,
    paddingBottom: theme.spacing.md,
    backgroundColor: '#41644A',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: theme.spacing.md,
  },
  headerContent: {
    flex: 1,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 20, // Slightly smaller since text is longer
    fontWeight: '700',
    color: '#F1F0E9',
  },
  emptyState: {
    alignItems: 'center',
    padding: theme.spacing.xl * 2,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: theme.spacing.md,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  gamesList: {
    padding: theme.spacing.lg,
  },
  gameCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: theme.spacing.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  pitchImage: {
    width: '100%',
    height: 160,
    backgroundColor: '#F9FAFB',
  },
  gameInfo: {
    padding: theme.spacing.lg,
  },
  pitchName: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  detailsContainer: {
    backgroundColor: '#F9FAFB',
    padding: theme.spacing.md,
    borderRadius: 12,
    marginBottom: theme.spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  spotsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  spotsText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  spotsTextWarning: {
    color: '#E9762B', // Orange warning color
  },
  joinButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 20,
    alignItems: 'center',
  },
  joinButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  joinButtonDisabled: {
    backgroundColor: '#E5E7EB', // Gray out the button
  },
  sectionHeader: {
    padding: theme.spacing.xl,
    paddingBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0D4715', // Dark green text
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: '#41644A', // Medium green text
    opacity: 0.8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.sm,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.sm,
    borderRadius: 8,
    backgroundColor: '#F0FDFA',
  },
  chatButtonText: {
    marginLeft: 4,
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  leaveButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 20,
    alignItems: 'center',
  },
  leaveButtonText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: theme.colors.error,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
}) 