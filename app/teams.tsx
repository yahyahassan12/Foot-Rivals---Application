import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native'
import { theme } from './styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useBookings } from './contexts/BookingContext'
import { useAuth } from './contexts/AuthContext'
import { router } from 'expo-router'

export default function TeamsScreen() {
  const { bookings } = useBookings()
  const { user } = useAuth()

  const myTeams = bookings.filter(booking => 
    booking.isPublic && 
    booking.status === 'upcoming' &&
    booking.joinedPlayers?.some(player => player.userId === user?.id)
  )

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#F1F0E9" />
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>My Teams</Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {myTeams.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people" size={48} color={theme.colors.text.secondary} />
            <Text style={styles.emptyStateText}>No teams joined yet</Text>
            <Text style={styles.emptyStateSubtext}>Join a game to play with others</Text>
            <Pressable 
              style={styles.findButton}
              onPress={() => router.push('/(tabs)/teamup')}
            >
              <Text style={styles.findButtonText}>Find Games</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.teamsList}>
            {myTeams.map(team => (
              <View key={team.id} style={styles.teamCard}>
                <Text style={styles.teamTitle}>{team.pitchName}</Text>
                <View style={styles.teamDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="calendar" size={16} color={theme.colors.text.secondary} />
                    <Text style={styles.detailText}>{team.date}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
                    <Text style={styles.detailText}>{team.time}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="people" size={16} color={theme.colors.text.secondary} />
                    <Text style={styles.detailText}>
                      {team.joinedPlayers.length}/{team.maxPlayers} players
                    </Text>
                  </View>
                </View>
                <View style={styles.playersList}>
                  <Text style={styles.playersTitle}>Players:</Text>
                  {team.joinedPlayers.map((player, index) => (
                    <Text key={player.userId} style={styles.playerName}>
                      {player.name}
                      {index < team.joinedPlayers.length - 1 ? ', ' : ''}
                    </Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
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
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0D4715',
    marginBottom: theme.spacing.md,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  findButton: {
    backgroundColor: '#41644A',
    padding: theme.spacing.md,
    borderRadius: 12,
  },
  findButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F1F0E9',
  },
  teamsList: {
    padding: theme.spacing.lg,
  },
  teamCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  teamTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0D4715',
    marginBottom: theme.spacing.sm,
  },
  teamDetails: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  playersList: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
    paddingTop: theme.spacing.md,
  },
  playersTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#41644A',
    marginBottom: theme.spacing.sm,
  },
  playerName: {
    fontSize: 14,
    color: theme.colors.text.secondary,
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