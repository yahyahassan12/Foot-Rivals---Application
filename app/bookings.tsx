import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native'
import { theme } from './styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useBookings } from './contexts/BookingContext'
import { useAuth } from './contexts/AuthContext'
import { router } from 'expo-router'

export default function BookingsScreen() {
  const { getUserBookings } = useBookings()
  const { user } = useAuth()
  const userBookings = getUserBookings(user?.id || '')

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#F1F0E9" />
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>My Bookings</Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Bookings</Text>
          {userBookings
            .filter(booking => booking.status === 'upcoming')
            .map(booking => (
              <View key={booking.id} style={styles.bookingCard}>
                <Text style={styles.bookingTitle}>{booking.pitchName}</Text>
                <View style={styles.bookingDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="calendar" size={16} color={theme.colors.text.secondary} />
                    <Text style={styles.detailText}>{booking.date}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
                    <Text style={styles.detailText}>{booking.time}</Text>
                  </View>
                </View>
              </View>
            ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Past Bookings</Text>
          {userBookings
            .filter(booking => booking.status === 'completed')
            .map(booking => (
              <View key={booking.id} style={[styles.bookingCard, styles.pastBooking]}>
                <Text style={styles.bookingTitle}>{booking.pitchName}</Text>
                <View style={styles.bookingDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="calendar" size={16} color={theme.colors.text.secondary} />
                    <Text style={styles.detailText}>{booking.date}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
                    <Text style={styles.detailText}>{booking.time}</Text>
                  </View>
                </View>
              </View>
            ))}
        </View>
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
    alignItems: 'center',
    padding: theme.spacing.lg,
    paddingTop: 40,
    backgroundColor: '#41644A',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backButton: {
    padding: theme.spacing.sm,
  },
  headerContent: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F1F0E9',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0D4715',
    marginBottom: theme.spacing.md,
  },
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  pastBooking: {
    opacity: 0.8,
  },
  bookingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0D4715',
    marginBottom: theme.spacing.sm,
  },
  bookingDetails: {
    gap: theme.spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
}) 