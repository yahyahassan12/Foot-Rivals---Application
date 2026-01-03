import React from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable, Image, Alert } from 'react-native'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useBookings, Booking } from '../contexts/BookingContext'
import { useAuth } from '../contexts/AuthContext'
import { useInvitations } from '../contexts/InvitationContext'
import { router } from 'expo-router'
import { useState, useEffect } from 'react'
import { Rating } from '../components/Rating'

const APP_FEATURES: {
  icon: keyof typeof Ionicons.glyphMap
  title: string
  description: string
}[] = [
  {
    icon: 'search-outline',
    title: 'Find Pitches',
    description: 'Browse and book from our selection of premium football pitches',
  },
  {
    icon: 'calendar-outline',
    title: 'Easy Booking',
    description: 'Simple and quick booking process with instant confirmation',
  },
  {
    icon: 'people-outline',
    title: 'Community',
    description: 'Join the largest football community in Hungary',
  },
]

export default function HomeScreen() {
  const { getUserBookings, cancelBooking, bookings, ratePitch } = useBookings()
  const { user } = useAuth()
  const { getUserInvitations } = useInvitations()
  
  const pendingInvitations = user ? getUserInvitations(user.id).length : 0
  const [showAllPastBookings, setShowAllPastBookings] = useState(false)
  const [userBookings, setUserBookings] = useState<Booking[]>([])

  useEffect(() => {
    // Get initial bookings and update when bookings change
    const userBookings = getUserBookings(user?.id || '')
    setUserBookings(userBookings)
  }, [user, bookings, getUserBookings]) // Re-run when user or bookings change

  const upcomingBookings = userBookings.filter(booking => booking.status === 'upcoming')
  const completedBookings = userBookings.filter(booking => booking.status === 'completed')

  const handleCancelBooking = (bookingId: string, pitchName: string) => {
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your booking at ${pitchName}?`,
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelBooking(bookingId)
              // Force a re-render by getting fresh bookings
              const freshBookings = getUserBookings(user?.id || '')
              // Update local state
              setUserBookings(freshBookings)
              Alert.alert('Success', 'Booking cancelled successfully')
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel booking. Please try again.')
            }
          },
        },
      ]
    )
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <Image 
              source={require('../../assets/logo1.png')} 
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>Welcome back</Text>
            <Text style={styles.userName}>
              {user?.user_metadata?.name || user?.email?.split('@')[0] || 'Guest'}
            </Text>
          </View>
        </View>
        <Pressable 
          style={styles.notificationButton}
          onPress={() => router.push('/notifications')}
        >
          <Ionicons name="notifications" size={24} color="#F1F0E9" />
          {pendingInvitations > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {pendingInvitations > 99 ? '99+' : pendingInvitations}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Upcoming Bookings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Bookings</Text>
        {upcomingBookings.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={theme.colors.text.secondary} />
            <Text style={styles.emptyStateText}>No upcoming bookings</Text>
          </View>
        ) : (
          upcomingBookings.map((booking) => (
            <View key={booking.id} style={styles.bookingCard}>
              <Image 
                source={booking.image}
                style={styles.bookingImage}
                resizeMode="cover"
              />
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingTitle}>{booking.pitchName}</Text>
                <View style={styles.bookingDetails}>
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
                </View>
                <View style={styles.buttonContainer}>
                  <Pressable 
                    style={styles.detailsButton}
                    onPress={() => router.push(`/booking/${booking.id}`)}
                  >
                    <Text style={styles.detailsButtonText}>View Details</Text>
                  </Pressable>
                  <Pressable 
                    style={styles.cancelButton}
                    onPress={() => handleCancelBooking(booking.id, booking.pitchName)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel Booking</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Past Bookings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Past Bookings</Text>
        {completedBookings.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="time" size={48} color={theme.colors.text.secondary} />
            <Text style={styles.emptyStateText}>No past bookings</Text>
          </View>
        ) : (
          <>
            {(showAllPastBookings ? completedBookings : completedBookings.slice(0, 1)).map((booking) => (
              <View key={booking.id} style={[styles.bookingCard, styles.completedBooking]}>
                <Image 
                  source={booking.image}
                  style={styles.bookingImage}
                  resizeMode="cover"
                />
                <View style={styles.bookingInfo}>
                  <Text style={styles.bookingTitle}>{booking.pitchName}</Text>
                  <View style={styles.bookingDetails}>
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
                  </View>
                  <View style={styles.completedBadge}>
                    <Text style={styles.completedText}>Completed</Text>
                  </View>
                  <Pressable 
                    style={[styles.detailsButton, { marginTop: theme.spacing.md }]}
                    onPress={() => router.push(`/booking/${booking.id}`)}
                  >
                    <Text style={styles.detailsButtonText}>View Details</Text>
                  </Pressable>
                </View>
                {!booking.hasRated && (
                  <View style={styles.ratingContainer}>
                    <Text style={styles.ratingTitle}>How was your experience?</Text>
                    <Text style={styles.ratingSubtitle}>Rate this pitch</Text>
                    <Rating
                      rating={0}
                      size={24}
                      onRatingChange={(rating) => {
                        ratePitch(booking.id, rating)
                        Alert.alert('Thank you for your rating!')
                      }}
                    />
                  </View>
                )}
                {booking.hasRated && (
                  <View style={styles.ratedContainer}>
                    <View style={styles.ratedHeader}>
                      <Ionicons name="star" size={18} color={theme.colors.primary} />
                      <Text style={styles.ratedTitle}>Your Rating</Text>
                    </View>
                    <Rating 
                      rating={booking.rating || 0} 
                      readonly 
                      size={20}
                    />
                  </View>
                )}
              </View>
            ))}

            {completedBookings.length > 1 && (
              <Pressable 
                style={styles.showMoreButton}
                onPress={() => setShowAllPastBookings(!showAllPastBookings)}
              >
                <Text style={styles.showMoreText}>
                  {showAllPastBookings ? 'Show Less' : `Show More (${completedBookings.length - 1} more)`}
                </Text>
                <Ionicons 
                  name={showAllPastBookings ? "chevron-up" : "chevron-down"} 
                  size={16} 
                  color={theme.colors.primary} 
                />
              </Pressable>
            )}
          </>
        )}
      </View>

      {/* App Features */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What We Offer</Text>
        {APP_FEATURES.map((feature, index) => (
          <View key={index} style={styles.featureCard}>
            <View style={styles.featureIcon}>
              <Ionicons name={feature.icon} size={24} color={theme.colors.primary} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoContainer: {
    width: 85,
    height: 85,
    backgroundColor: 'white',
    borderRadius: 42.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    padding: 0,
  },
  logo: {
    width: '1511%',
    height: '151%',
  },
  welcomeContainer: {
    marginLeft: theme.spacing.lg,
  },
  welcomeText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F1F0E9',
  },
  notificationButton: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '700',
  },
  section: {
    padding: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0D4715', // Dark green text
    marginBottom: theme.spacing.lg,
  },
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(65, 100, 74, 0.1)', // Light border with green tint
  },
  bookingImage: {
    width: '100%',
    height: 150,
  },
  bookingInfo: {
    padding: theme.spacing.lg,
  },
  bookingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#41644A', // Medium green text
  },
  bookingDetails: {
    gap: theme.spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(65, 100, 74, 0.1)',
    gap: theme.spacing.lg,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F1F0E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  featureContent: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#41644A',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#41644A',
    opacity: 0.8,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    padding: theme.spacing.xl,
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(65, 100, 74, 0.1)',
  },
  emptyStateText: {
    marginTop: theme.spacing.md,
    fontSize: 16,
    color: '#41644A',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
    justifyContent: 'flex-end',
  },
  detailsButton: {
    backgroundColor: '#41644A',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: 'white',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  detailsButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '500',
  },
  cancelButtonText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '500',
  },
  completedBooking: {
    opacity: 0.9,
  },
  completedBadge: {
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    backgroundColor: '#F0FDFA',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  completedText: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '500',
  },
  showMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  showMoreText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  accentButton: {
    backgroundColor: '#E9762B', // Orange accent
  },
  accentText: {
    color: '#E9762B', // Orange accent
  },
  ratingContainer: {
    marginTop: theme.spacing.md,
    padding: theme.spacing.lg,
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.primary + '20',
  },
  ratingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  ratingSubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.md,
  },
  ratedContainer: {
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  ratedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  ratedTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
}) 