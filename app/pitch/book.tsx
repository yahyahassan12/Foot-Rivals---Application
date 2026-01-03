import { View, Text, StyleSheet, ScrollView, Pressable, Alert, Switch } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { theme } from '../styles/theme'
import { useState, useEffect } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { PITCH_DETAILS } from './[id]'
import { useBookings } from '../contexts/BookingContext'
import { useAuth } from '../contexts/AuthContext'
import { DatePicker } from '../components/DatePicker'
import { TimeSlotPicker } from '../components/TimeSlotPicker'

// Available player counts based on pitch size
const PLAYER_COUNTS = {
  '5-a-side': [6, 8, 10],
  '7-a-side': [8, 10, 14],
  '11-a-side': [12, 16, 22],
}

// Update the player count options based on pitch size
const PLAYER_OPTIONS = {
  '5-a-side': [2, 4, 6, 8, 10],
  '7-a-side': [4, 6, 8, 10, 14],
  '11-a-side': [6, 8, 10, 14, 22],
}

export default function BookingScreen() {
  const { id } = useLocalSearchParams()
  const pitch = PITCH_DETAILS[id as string]
  const { addBooking, isTimeSlotAvailable } = useBookings()
  const { user } = useAuth()

  // Date and time selection
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [selectedDuration, setSelectedDuration] = useState(1)
  const [availableTimes, setAvailableTimes] = useState<string[]>(pitch?.availableTimes || [])

  // Booking options
  const [isPublic, setIsPublic] = useState(false)
  const [playersNeeded, setPlayersNeeded] = useState(0)

  // Update available times when date or duration changes
  useEffect(() => {
    if (selectedDate && pitch) {
      const times = pitch.availableTimes.filter(time => 
        isTimeSlotAvailable(
          pitch.id,
          selectedDate.toLocaleDateString(),
          time,
          selectedDuration
        )
      )
      setAvailableTimes(times)
      // Clear selected time if it's no longer available
      if (selectedTime && !times.includes(selectedTime)) {
        setSelectedTime(null)
      }
    }
  }, [selectedDate, selectedDuration, pitch])

  if (!pitch) {
    return (
      <View style={styles.container}>
        <Text>Pitch not found</Text>
      </View>
    )
  }

  const handleBooking = async () => {
    if (!user) {
      Alert.alert(
        'Login Required',
        'Please log in first to book a pitch',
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

    if (!selectedDate || !selectedTime) {
      Alert.alert('Error', 'Please select both date and time')
      return
    }

    // Check if the time slot is still available
    const isAvailable = isTimeSlotAvailable(
      pitch.id,
      selectedDate.toLocaleDateString(),
      selectedTime,
      selectedDuration
    )

    if (!isAvailable) {
      Alert.alert(
        'Time Slot Unavailable',
        'Sorry, this time slot has just been booked. Please select another time.',
        [{ text: 'OK' }]
      )
      return
    }

    if (isPublic && playersNeeded === 0) {
      Alert.alert('Error', 'Please select number of players needed')
      return
    }

    // Get the correct image based on pitch ID
    const pitchImages = {
      '1': require('../../assets/pitch1.png'),
      '2': require('../../assets/pitch2.png'),
      '3': require('../../assets/pitch3.png'),
    }

    try {
      await addBooking({
        userId: user.id,
        pitchId: pitch.id,
        pitchName: pitch.name,
        date: selectedDate,
        time: selectedTime,
        duration: selectedDuration,
        image: pitchImages[pitch.id as keyof typeof pitchImages],
        isPublic,
        playerCount: playersNeeded || 1,
        joinedPlayers: [],
        maxPlayers: isPublic ? playersNeeded : 1,
        hostName: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
      })

      router.replace({
        pathname: '/pitch/success',
        params: {
          pitchName: pitch.name,
          time: selectedTime,
          date: selectedDate.toLocaleDateString(),
          duration: selectedDuration.toString()
        }
      })
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create booking')
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Booking Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Selected Pitch</Text>
          <View style={styles.pitchInfo}>
            <Text style={styles.pitchName}>{pitch.name}</Text>
            <Text style={styles.pitchLocation}>{pitch.location}</Text>
          </View>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <DatePicker
            selectedDate={selectedDate}
            onDateChange={(date) => {
              setSelectedDate(date)
              setSelectedTime(null) // Clear time when date changes
            }}
            minDate={new Date()}
            maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
          />
        </View>

        {/* Time Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Time Slot</Text>
          {selectedDate ? (
            <TimeSlotPicker
              availableTimes={availableTimes}
              selectedTime={selectedTime}
              onTimeSelect={setSelectedTime}
              duration={selectedDuration}
            />
          ) : (
            <View style={styles.selectDatePrompt}>
              <Ionicons name="calendar-outline" size={32} color={theme.colors.text.secondary} />
              <Text style={styles.selectDateText}>Please select a date first</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Duration</Text>
          <View style={styles.durationSelector}>
            {[1, 2, 3].map((hours) => (
              <Pressable
                key={hours}
                style={[
                  styles.durationOption,
                  selectedDuration === hours && styles.durationOptionSelected,
                ]}
                onPress={() => setSelectedDuration(hours)}
              >
                <Text style={[
                  styles.durationText,
                  selectedDuration === hours && styles.durationTextSelected,
                ]}>{hours}h</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Booking Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Options</Text>
          
          <View style={styles.optionsContainer}>
            {/* Public/Private Toggle */}
            <View style={styles.optionRow}>
              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Make Booking Public</Text>
                <Text style={styles.optionDescription}>
                  Allow other players to join your game
                </Text>
              </View>
              <Switch
                value={isPublic}
                onValueChange={setIsPublic}
                trackColor={{ false: '#E5E7EB', true: '#0F766E' }}
                thumbColor="white"
              />
            </View>

            {/* Players Needed Selection */}
            {isPublic && (
              <View style={styles.playersSection}>
                <View style={styles.playersTitleRow}>
                  <Ionicons name="people" size={20} color={theme.colors.primary} />
                  <Text style={styles.playersTitle}>Players Needed</Text>
                </View>
                <View style={styles.playerCountSelector}>
                  {PLAYER_OPTIONS[pitch.size].map((count) => (
                    <Pressable
                      key={count}
                      style={[
                        styles.playerCountOption,
                        playersNeeded === count && styles.playerCountOptionSelected,
                      ]}
                      onPress={() => setPlayersNeeded(count)}
                    >
                      <Text style={[
                        styles.playerCountText,
                        playersNeeded === count && styles.playerCountTextSelected,
                      ]}>{count}</Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.playerNote}>
                  Select how many players you need for the game
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Breakdown</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Rate per hour</Text>
            <Text style={styles.priceValue}>{pitch.price} HUF</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Duration</Text>
            <Text style={styles.priceValue}>{selectedDuration} hour(s)</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              {pitch.price * selectedDuration} HUF
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable 
          style={[
            styles.bookButton,
            (!selectedDate || !selectedTime) && styles.bookButtonDisabled
          ]} 
          onPress={handleBooking}
          disabled={!selectedDate || !selectedTime}
        >
          <Text style={styles.bookButtonText}>Confirm Booking</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  backButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: theme.spacing.xl,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  pitchInfo: {
    backgroundColor: '#F9FAFB',
    padding: theme.spacing.lg,
    borderRadius: 12,
  },
  pitchName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  pitchLocation: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  selectDatePrompt: {
    alignItems: 'center',
    padding: theme.spacing.xl,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  selectDateText: {
    color: theme.colors.text.secondary,
    fontSize: 14,
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
  bookButtonDisabled: {
    opacity: 0.5,
  },
  durationSelector: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  durationOption: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
  },
  durationOptionSelected: {
    backgroundColor: theme.colors.primary,
  },
  durationText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  durationTextSelected: {
    color: 'white',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  priceLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  priceValue: {
    fontSize: 14,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  footer: {
    padding: theme.spacing.xl,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  bookButton: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  optionsContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  optionInfo: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  playersSection: {
    padding: theme.spacing.lg,
  },
  playersTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  playersTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  playerCountSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  playerCountOption: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  playerCountOptionSelected: {
    backgroundColor: '#F0FDFA',
    borderColor: theme.colors.primary,
  },
  playerCountText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  playerCountTextSelected: {
    color: theme.colors.primary,
  },
  playerNote: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
}) 