import { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Alert } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useBookings } from '../contexts/BookingContext'
import { useAuth } from '../contexts/AuthContext'
import { DatePicker } from '../components/DatePicker'
import { TimeSlotPicker } from '../components/TimeSlotPicker'

// Update the pitch details type
export const PITCH_DETAILS: Record<string, {
  id: string
  name: string
  location: string
  price: number
  rating: number
  image: number  // Specifically for require() images
  size: '5-a-side' | '7-a-side' | '11-a-side'
  facilities: string[]
  description: string
  availableTimes: string[]
}> = {
  '1': {
    id: '1',
    name: 'Újpest Football Arena',
    location: 'Budapest, District IV',
    price: 15000,
    rating: 4.8,
    image: require('../../assets/pitch1.png'),
    size: '5-a-side',
    facilities: ['Floodlights', 'Changing Rooms', 'Parking', 'Showers', 'Equipment Rental'],
    description: 'Premium artificial turf pitch perfect for 5-a-side games. Recently renovated with professional-grade facilities and flood lighting for evening matches.',
    availableTimes: ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00']
  },
  '2': {
    id: '2',
    name: 'MTK Training Ground',
    location: 'Budapest, District VIII',
    price: 12000,
    rating: 4.5,
    image: require('../../assets/pitch2.png'),
    size: '7-a-side',
    facilities: ['Indoor', 'Showers', 'Cafe', 'Parking', 'First Aid'],
    description: 'Indoor football facility with professional amenities. Perfect for year-round play.',
    availableTimes: ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00']
  },
  '3': {
    id: '3',
    name: 'Ferencváros Complex',
    location: 'Budapest, District IX',
    price: 18000,
    rating: 4.9,
    image: require('../../assets/pitch3.png'),
    size: '11-a-side',
    facilities: ['Professional Turf', 'Gym', 'Cafe', 'Changing Rooms'],
    description: 'Professional football pitch with FIFA-standard facilities.',
    availableTimes: ['08:00', '10:00', '12:00', '14:00', '16:00']
  }
}

export default function PitchDetailsScreen() {
  const { id } = useLocalSearchParams()
  const pitch = PITCH_DETAILS[id as string]
  const { addBooking, bookings, isTimeSlotAvailable } = useBookings()
  const { user } = useAuth()
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [availableTimes, setAvailableTimes] = useState<string[]>(pitch.availableTimes)
  const [selectedDuration, setSelectedDuration] = useState(1)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [isPublic, setIsPublic] = useState(false)
  const [playersNeeded, setPlayersNeeded] = useState(0)

  // Calculate average rating
  const pitchRatings = bookings.filter(b => b.pitchId === id && b.hasRated)
  const averageRating = pitchRatings.length > 0
    ? (pitchRatings.reduce((sum, b) => sum + (b.rating || 0), 0) / pitchRatings.length).toFixed(1)
    : pitch.rating.toFixed(1)

  // Add review count
  const reviewCount = pitchRatings.length

  // Filter available times based on selected date
  const getAvailableTimesForDate = (date: Date) => {
    return pitch.availableTimes.filter(time => 
      isTimeSlotAvailable(
        id as string,
        date.toLocaleDateString(),
        time,
        selectedDuration
      )
    )
  }

  // Update available times when date changes
  useEffect(() => {
    if (selectedDate) {
      setAvailableTimes(getAvailableTimesForDate(selectedDate))
    }
  }, [selectedDate])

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

    if (isPublic && playersNeeded === 0) {
      Alert.alert('Error', 'Please select number of players needed')
      return
    }

    try {
      await addBooking({
        userId: user.id,
        pitchId: id as string,
        pitchName: pitch.name,
        date: selectedDate.toLocaleDateString(),
        time: selectedTime,
        duration: selectedDuration,
        image: pitch.image,
        playerCount: isPublic ? playersNeeded : 1,
        joinedPlayers: [],
        maxPlayers: isPublic ? playersNeeded : 1,
        isPublic,
        hostName: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        status: 'upcoming',
      })
      
      router.replace({
        pathname: '/pitch/success',
        params: {
          pitchName: pitch.name,
          time: selectedTime,
          duration: selectedDuration
        }
      })
    } catch (error) {
      Alert.alert('Error', 'Failed to book pitch')
    }
  }

  if (!pitch) {
    return (
      <View style={styles.container}>
        <Text>Pitch not found</Text>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} bounces={false}>
      {/* Header Image */}
      <View style={styles.imageContainer}>
        <Image 
          source={pitch.image} 
          style={styles.image}
          resizeMode="cover"
        />
        <Pressable 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </Pressable>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Basic Info */}
        <View style={styles.header}>
          <View>
            <Text style={styles.name}>{pitch.name}</Text>
            <View style={styles.locationContainer}>
              <Ionicons name="location" size={16} color={theme.colors.text.secondary} />
              <Text style={styles.location}>{pitch.location}</Text>
            </View>
          </View>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={20} color="#FBC02D" />
            <Text style={styles.rating}>{averageRating}</Text>
          </View>
        </View>

        {/* Description */}
        <Text style={styles.description}>{pitch.description}</Text>

        {/* Facilities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Facilities</Text>
          <View style={styles.facilitiesContainer}>
            {pitch.facilities.map((facility, index) => (
              <View key={index} style={styles.facilityTag}>
                <Text style={styles.facilityText}>{facility}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <DatePicker
            selectedDate={selectedDate}
            onDateChange={(date) => {
              setSelectedDate(date)
              setAvailableTimes(getAvailableTimesForDate(date))
            }}
            minDate={new Date()}
            maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
          />
        </View>

        {/* Available Times */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Time Slots</Text>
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
              <Text style={styles.selectDateText}>Please select a date to see available times</Text>
            </View>
          )}
        </View>

        {/* Duration */}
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
                onPress={() => {
                  setSelectedDuration(hours)
                  if (selectedDate) {
                    setAvailableTimes(getAvailableTimesForDate(selectedDate))
                  }
                }}
              >
                <Text style={[
                  styles.durationText,
                  selectedDuration === hours && styles.durationTextSelected,
                ]}>{hours}h</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Game Type */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Game Type</Text>
          <View style={styles.gameTypeContainer}>
            <Pressable 
              style={[
                styles.gameTypeOption,
                !isPublic && styles.gameTypeOptionSelected
              ]}
              onPress={() => setIsPublic(false)}
            >
              <Text style={[
                styles.gameTypeText,
                !isPublic && styles.gameTypeTextSelected
              ]}>Private Game</Text>
            </Pressable>
            <Pressable 
              style={[
                styles.gameTypeOption,
                isPublic && styles.gameTypeOptionSelected
              ]}
              onPress={() => setIsPublic(true)}
            >
              <Text style={[
                styles.gameTypeText,
                isPublic && styles.gameTypeTextSelected
              ]}>Public Game</Text>
            </Pressable>
          </View>

          {isPublic && (
            <View style={styles.playersNeededContainer}>
              <Text style={styles.playersNeededLabel}>Players Needed</Text>
              <View style={styles.playersSelector}>
                {[2, 4, 6, 8, 10].map((count) => (
                  <Pressable
                    key={count}
                    style={[
                      styles.playerCountOption,
                      playersNeeded === count && styles.playerCountOptionSelected
                    ]}
                    onPress={() => setPlayersNeeded(count)}
                  >
                    <Text style={[
                      styles.playerCountText,
                      playersNeeded === count && styles.playerCountTextSelected
                    ]}>{count}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Price Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price</Text>
          <View style={styles.priceCard}>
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
        </View>

        {/* Reviews Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Reviews</Text>
            <View style={styles.ratingsSummary}>
              <Ionicons name="star" size={16} color="#FBC02D" />
              <Text style={styles.averageRating}>{averageRating}</Text>
              <Text style={styles.totalReviews}>({reviewCount} reviews)</Text>
            </View>
          </View>

          {pitchRatings.length > 0 ? (
            pitchRatings.map((booking) => (
              <View key={booking.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Text style={styles.reviewerName}>
                    {booking.hostName}
                  </Text>
                  <View style={styles.stars}>
                    {[...Array(5)].map((_, i) => (
                      <Ionicons
                        key={i}
                        name="star"
                        size={14}
                        color={i < (booking.rating || 0) ? '#FBC02D' : '#E5E7EB'}
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.reviewDate}>{booking.date}</Text>
              </View>
            ))
          ) : (
            <View style={styles.noReviews}>
              <Text style={styles.noReviewsText}>No reviews yet</Text>
            </View>
          )}
        </View>

        {/* Book Now Button */}
        <View style={styles.bookingSection}>
          <Pressable 
            style={[
              styles.bookButton,
              (!selectedDate || !selectedTime) && styles.bookButtonDisabled
            ]}
            onPress={handleBooking}
            disabled={!selectedDate || !selectedTime}
          >
            <Text style={styles.bookButtonText}>Book Now</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  imageContainer: {
    position: 'relative',
    height: 300,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: 44,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: theme.spacing.xl,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    marginLeft: 4,
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  ratingContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.xl,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  facilitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  facilityTag: {
    backgroundColor: '#F0FDFA',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  facilityText: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  bookingSection: {
    padding: theme.spacing.lg,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  bookButton: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonDisabled: {
    opacity: 0.5,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  ratingsSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  averageRating: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  totalReviews: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  reviewCard: {
    backgroundColor: 'white',
    padding: theme.spacing.md,
    borderRadius: 8,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewDate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  noReviews: {
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  noReviewsText: {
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
  durationSelector: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  durationOption: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  durationOptionSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  durationText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  durationTextSelected: {
    color: 'white',
  },
  priceCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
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
  gameTypeContainer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  gameTypeOption: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  gameTypeOptionSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  gameTypeText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  gameTypeTextSelected: {
    color: 'white',
  },
  playersNeededContainer: {
    marginTop: theme.spacing.md,
  },
  playersNeededLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  playersSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  playerCountOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  playerCountOptionSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  playerCountText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  playerCountTextSelected: {
    color: 'white',
  },
}) 