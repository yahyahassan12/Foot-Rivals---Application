import { View, Text, StyleSheet, ScrollView, Pressable, Alert, ActivityIndicator } from 'react-native'
import { PageHeader } from './components/PageHeader'
import { theme } from './styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from './contexts/AuthContext'
import { useBookings } from './contexts/BookingContext'
import { useInvitations } from './contexts/InvitationContext'
import { supabase } from './lib/supabase'
import { router } from 'expo-router'
import { useState, useEffect } from 'react'

const ADMIN_EMAILS = ['yahhassan854@gmail.com', 'adelsaadany1@gmail.com']

export default function AdminPanelScreen() {
  const { user } = useAuth()
  const { bookings } = useBookings()
  const { invitations } = useInvitations()
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalInvitations: 0,
    pendingInvitations: 0,
  })
  const [loading, setLoading] = useState(true)

  // Check if user is admin
  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email)

  useEffect(() => {
    if (!isAdmin) {
      Alert.alert('Access Denied', 'You do not have permission to access this page.')
      router.back()
      return
    }
    loadStats()
  }, [isAdmin])

  const loadStats = async () => {
    try {
      // Get total users
      const { count: userCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      // Get booking stats
      const totalBookings = bookings.length
      const upcomingBookings = bookings.filter(b => b.status === 'upcoming').length
      const completedBookings = bookings.filter(b => b.status === 'completed').length

      // Get invitation stats
      const totalInvitations = invitations.length
      const pendingInvitations = invitations.filter(i => i.status === 'pending').length

      setStats({
        totalUsers: userCount || 0,
        totalBookings,
        totalInvitations,
        pendingInvitations,
      })
    } catch (error) {
      console.error('Error loading admin stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isAdmin) {
    return null
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <PageHeader title="Admin Panel" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading admin data...</Text>
        </View>
      </View>
    )
  }

  const upcomingBookings = bookings.filter(b => b.status === 'upcoming')
  const completedBookings = bookings.filter(b => b.status === 'completed')
  const publicGames = bookings.filter(b => b.isPublic && b.status === 'upcoming')

  return (
    <View style={styles.container}>
      <PageHeader title="Admin Panel" />
      <ScrollView style={styles.content}>
        {/* Stats Cards */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Ionicons name="people" size={32} color={theme.colors.primary} />
            <Text style={styles.statNumber}>{stats.totalUsers}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="calendar" size={32} color="#10B981" />
            <Text style={styles.statNumber}>{stats.totalBookings}</Text>
            <Text style={styles.statLabel}>Total Bookings</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="mail" size={32} color="#F59E0B" />
            <Text style={styles.statNumber}>{stats.totalInvitations}</Text>
            <Text style={styles.statLabel}>Total Invitations</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="hourglass" size={32} color="#EF4444" />
            <Text style={styles.statNumber}>{stats.pendingInvitations}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        {/* Booking Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Overview</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Upcoming Bookings:</Text>
            <Text style={styles.infoValue}>{upcomingBookings.length}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Completed Bookings:</Text>
            <Text style={styles.infoValue}>{completedBookings.length}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Public Games:</Text>
            <Text style={styles.infoValue}>{publicGames.length}</Text>
          </View>
        </View>

        {/* Recent Bookings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Bookings</Text>
          {upcomingBookings.slice(0, 5).map((booking) => (
            <View key={booking.id} style={styles.bookingItem}>
              <View style={styles.bookingItemHeader}>
                <Text style={styles.bookingItemTitle}>{booking.pitchName}</Text>
                <Text style={styles.bookingItemStatus}>{booking.status}</Text>
              </View>
              <Text style={styles.bookingItemDetails}>
                {booking.date} at {booking.time} • {booking.hostName}
              </Text>
              {booking.isPublic && (
                <Text style={styles.bookingItemPublic}>
                  Public Game • {booking.joinedPlayers.length}/{booking.maxPlayers} players
                </Text>
              )}
            </View>
          ))}
          {upcomingBookings.length === 0 && (
            <Text style={styles.emptyText}>No upcoming bookings</Text>
          )}
        </View>

        {/* System Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Admin Email:</Text>
            <Text style={styles.infoValue}>{user?.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Version:</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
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
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: theme.spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginTop: theme.spacing.sm,
  },
  statLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  infoLabel: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  bookingItem: {
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  bookingItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  bookingItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  bookingItemStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bookingItemDetails: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  bookingItemPublic: {
    fontSize: 12,
    color: theme.colors.primary,
    marginTop: 4,
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    padding: theme.spacing.md,
  },
})

