import { View, Text, StyleSheet, ScrollView, Image, Pressable, Alert, TextInput, Modal } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useBookings } from '../contexts/BookingContext'
import { PageHeader } from '../components/PageHeader'
import { Rating } from '../components/Rating'
import { useAuth } from '../contexts/AuthContext'
import { useInvitations } from '../contexts/InvitationContext'
import { useState } from 'react'

export default function BookingDetailsScreen() {
  const { id } = useLocalSearchParams()
  const { bookings, getBookingById, ratePitch, cancelBooking } = useBookings()
  const { user } = useAuth()
  const { sendInvitation, searchUsersByName } = useInvitations()
  const booking = getBookingById(id as string)
  
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [inviteName, setInviteName] = useState('')
  const [searchResults, setSearchResults] = useState<Array<{ id: string; name: string; email: string }>>([])
  const [isSearching, setIsSearching] = useState(false)

  const handleCancelBooking = () => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes', 
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelBooking(id as string)
              Alert.alert('Success', 'Booking cancelled successfully')
              router.back()
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel booking')
            }
          }
        }
      ]
    )
  }

  const handleRate = async (rating: number) => {
    try {
      await ratePitch(id as string, rating)
      Alert.alert('Success', 'Thank you for your rating!')
    } catch (error) {
      Alert.alert('Error', 'Failed to submit rating')
    }
  }

  const handleSearchUser = async (name: string) => {
    setInviteName(name)
    if (name.length < 2) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const results = await searchUsersByName(name)
      setSearchResults(results)
    } catch (error) {
      console.error('Error searching users:', error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handleSendInvite = async (name?: string) => {
    const nameToInvite = name || inviteName.trim()
    if (!nameToInvite) {
      Alert.alert('Error', 'Please enter a name')
      return
    }

    if (!booking) {
      Alert.alert('Error', 'Booking not found')
      return
    }

    try {
      await sendInvitation(booking.id, nameToInvite)
      Alert.alert('Success', `Invitation sent to ${nameToInvite}!`)
      setShowInviteModal(false)
      setInviteName('')
      setSearchResults([])
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send invitation')
    }
  }

  if (bookings.length === 0) {
    return (
      <View style={styles.container}>
        <PageHeader title="Booking Details" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    )
  }

  if (!booking) {
    return (
      <View style={styles.container}>
        <PageHeader title="Booking Details" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Booking not found</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <PageHeader title="Booking Details" />
      <ScrollView>
        <Image 
          source={typeof booking.image === 'number' ? booking.image : booking.image}
          style={styles.image}
          resizeMode="cover"
        />
        
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.pitchName}>{booking.pitchName}</Text>
            <View style={styles.statusBadge}>
              <Text style={[
                styles.statusText,
                { color: booking.status === 'completed' ? theme.colors.primary : '#E9762B' }
              ]}>
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </Text>
            </View>
          </View>
          
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Ionicons name="calendar" size={20} color={theme.colors.text.secondary} />
              <Text style={styles.detailLabel}>Date:</Text>
              <Text style={styles.detailText}>{booking.date}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Ionicons name="time" size={20} color={theme.colors.text.secondary} />
              <Text style={styles.detailLabel}>Time:</Text>
              <Text style={styles.detailText}>{booking.time} ({booking.duration}h)</Text>
            </View>

            {booking.isPublic && (
              <>
                <View style={styles.detailRow}>
                  <Ionicons name="people" size={20} color={theme.colors.text.secondary} />
                  <Text style={styles.detailLabel}>Players:</Text>
                  <Text style={styles.detailText}>
                    {booking.joinedPlayers.length}/{booking.maxPlayers}
                  </Text>
                </View>

                <View style={styles.playersCard}>
                  <Text style={styles.playersTitle}>Participants:</Text>
                  <Text style={styles.playerName}>• {booking.hostName} (Host)</Text>
                  {booking.joinedPlayers.map(player => (
                    <Text key={player.userId} style={styles.playerName}>
                      • {player.name}
                    </Text>
                  ))}
                </View>
              </>
            )}
          </View>

          {booking.status === 'completed' && !booking.hasRated && (
            <View style={styles.ratingCard}>
              <Text style={styles.ratingTitle}>Rate your experience</Text>
              <Text style={styles.ratingSubtitle}>How was your game?</Text>
              <Rating 
                rating={0}
                onRatingChange={handleRate}
                size={32}
              />
            </View>
          )}

          {booking.status === 'upcoming' && (
            <View style={styles.actions}>
              <Pressable 
                style={styles.inviteButton}
                onPress={() => setShowInviteModal(true)}
              >
                <Ionicons name="person-add-outline" size={20} color="white" />
                <Text style={styles.inviteButtonText}>Invite User</Text>
              </Pressable>

              {booking.isPublic && (
                <Pressable 
                  style={styles.chatButton}
                  onPress={() => router.push(`/chat/${booking.id}`)}
                >
                  <Ionicons name="chatbubble-outline" size={20} color="white" />
                  <Text style={styles.chatButtonText}>Chat</Text>
                </Pressable>
              )}

              <Pressable 
                style={[
                  styles.cancelButton,
                  !booking.isPublic && styles.fullWidthButton
                ]}
                onPress={handleCancelBooking}
              >
                <Ionicons name="close-circle-outline" size={20} color="#DC2626" />
                <Text style={styles.cancelButtonText}>Cancel Booking</Text>
              </Pressable>
            </View>
          )}

          {/* Invite Modal */}
          <Modal
            visible={showInviteModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => {
              setShowInviteModal(false)
              setInviteName('')
              setSearchResults([])
            }}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Invite User</Text>
                  <Pressable onPress={() => {
                    setShowInviteModal(false)
                    setInviteName('')
                    setSearchResults([])
                  }}>
                    <Ionicons name="close" size={24} color={theme.colors.text.primary} />
                  </Pressable>
                </View>

                <View style={styles.modalBody}>
                  <Text style={styles.inputLabel}>Enter user name:</Text>
                  <TextInput
                    style={styles.input}
                    value={inviteName}
                    onChangeText={handleSearchUser}
                    placeholder="Type user name..."
                    autoCapitalize="words"
                  />

                  {isSearching && (
                    <Text style={styles.searchingText}>Searching...</Text>
                  )}

                  {searchResults.length > 0 && (
                    <View style={styles.searchResults}>
                      <Text style={styles.searchResultsTitle}>Found users:</Text>
                      {searchResults.map((user) => (
                        <Pressable
                          key={user.id}
                          style={styles.userResultItem}
                          onPress={() => handleSendInvite(user.name)}
                        >
                          <Ionicons name="person-circle-outline" size={24} color={theme.colors.primary} />
                          <View style={styles.userResultInfo}>
                            <Text style={styles.userResultName}>{user.name}</Text>
                            <Text style={styles.userResultEmail}>{user.email}</Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                  )}

                  {inviteName.length >= 2 && searchResults.length === 0 && !isSearching && (
                    <View style={styles.noResultsContainer}>
                      <Text style={styles.noResultsText}>
                        No users found with that name.
                      </Text>
                      <Text style={styles.noResultsSubtext}>
                        You can still send an invitation - they'll be notified when they sign up!
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.modalFooter}>
                  <Pressable
                    style={[styles.modalButton, styles.cancelModalButton]}
                    onPress={() => {
                      setShowInviteModal(false)
                      setInviteName('')
                      setSearchResults([])
                    }}
                  >
                    <Text style={styles.cancelModalButtonText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.modalButton, styles.sendButton]}
                    onPress={() => handleSendInvite()}
                  >
                    <Text style={styles.sendButtonText}>Send Invite</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  image: {
    width: '100%',
    height: 200,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pitchName: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text.primary,
    flex: 1,
  },
  statusBadge: {
    backgroundColor: '#F0FDFA',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  detailsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  detailLabel: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    width: 60,
  },
  detailText: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  playersCard: {
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: 8,
  },
  playersTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  playerName: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  ratingCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: theme.spacing.lg,
    alignItems: 'center',
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  ratingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  ratingSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  actions: {
    gap: theme.spacing.md,
  },
  chatButton: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: 12,
    gap: 8,
  },
  chatButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: 12,
    gap: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  cancelButtonText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  fullWidthButton: {
    flex: 1,
  },
  inviteButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: 12,
    gap: 8,
  },
  inviteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: theme.spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  modalBody: {
    marginBottom: theme.spacing.lg,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  input: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    padding: theme.spacing.md,
    fontSize: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  searchingText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  searchResults: {
    marginTop: theme.spacing.md,
  },
  searchResultsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  userResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  userResultInfo: {
    flex: 1,
  },
  userResultName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  userResultEmail: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  noResultsContainer: {
    padding: theme.spacing.md,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    marginTop: theme.spacing.sm,
  },
  noResultsText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  noResultsSubtext: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  modalButton: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelModalButton: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cancelModalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  sendButton: {
    backgroundColor: '#10B981',
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
}) 