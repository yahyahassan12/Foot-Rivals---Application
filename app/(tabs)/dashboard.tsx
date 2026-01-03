import { View, Text, StyleSheet, ScrollView, Pressable, Image, TextInput, Modal, Alert } from 'react-native'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useState, useMemo } from 'react'
import { router } from 'expo-router'
import { PageHeader } from '../components/PageHeader'
import { useBookings } from '../contexts/BookingContext'
import { useAuth } from '../contexts/AuthContext'

type Pitch = {
  id: string
  name: string
  location: string
  price: number
  rating: number
  image: number
  available: boolean
  facilities: string[]
  size: string
}

const DUMMY_PITCHES: Pitch[] = [
  {
    id: '1',
    name: 'Újpest Football Arena',
    location: 'Budapest, District IV',
    price: 15000,
    rating: 4.8,
    image: require('../../assets/pitch1.png'),
    available: true,
    facilities: ['Floodlights', 'Changing Rooms', 'Parking'],
    size: '5-a-side'
  },
  {
    id: '2',
    name: 'MTK Training Ground',
    location: 'Budapest, District VIII',
    price: 12000,
    rating: 4.5,
    image: require('../../assets/pitch2.png'),
    available: true,
    facilities: ['Indoor', 'Showers', 'Cafe'],
    size: '7-a-side'
  },
  {
    id: '3',
    name: 'Ferencváros Complex',
    location: 'Budapest, District IX',
    price: 18000,
    rating: 4.9,
    image: require('../../assets/pitch3.png'),
    available: true,
    facilities: ['Professional Turf', 'Gym', 'Cafe'],
    size: '11-a-side'
  }
]

// Available filters
const SIZES = ['5-a-side', '7-a-side', '11-a-side']
const FACILITIES = ['Floodlights', 'Changing Rooms', 'Parking', 'Indoor', 'Showers', 'Cafe', 'Professional Turf', 'Gym']
const PRICE_RANGES = [
  { label: 'Under 10,000 HUF', max: 10000 },
  { label: '10,000-15,000 HUF', min: 10000, max: 15000 },
  { label: '15,000-20,000 HUF', min: 15000, max: 20000 },
  { label: 'Over 20,000 HUF', min: 20000 },
]

const SORT_OPTIONS = [
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Rating', value: 'rating' },
] as const

export default function DashboardScreen() {
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([])
  const [selectedPriceRange, setSelectedPriceRange] = useState<typeof PRICE_RANGES[0] | null>(null)
  const [sortBy, setSortBy] = useState<typeof SORT_OPTIONS[number]['value'] | null>(null)
  const { bookings } = useBookings()
  const { user } = useAuth()

  // Filter pitches based on search and filters
  const filteredPitches = useMemo(() => {
    let filtered = DUMMY_PITCHES.filter(pitch => {
      // Search filter
      const matchesSearch = pitch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pitch.location.toLowerCase().includes(searchQuery.toLowerCase())
      if (!matchesSearch) return false

      // Size filter
      if (selectedSize && pitch.size !== selectedSize) return false

      // Facilities filter
      if (selectedFacilities.length > 0) {
        const hasAllFacilities = selectedFacilities.every(facility => 
          pitch.facilities.includes(facility)
        )
        if (!hasAllFacilities) return false
      }

      // Price filter
      if (selectedPriceRange) {
        if (selectedPriceRange.min && pitch.price < selectedPriceRange.min) return false
        if (selectedPriceRange.max && pitch.price > selectedPriceRange.max) return false
      }

      return true
    })

    // Apply sorting
    if (sortBy) {
      filtered = [...filtered].sort((a, b) => {
        switch (sortBy) {
          case 'price_asc':
            return a.price - b.price
          case 'price_desc':
            return b.price - a.price
          case 'rating':
            return b.rating - a.rating
          default:
            return 0
        }
      })
    }

    return filtered
  }, [searchQuery, selectedSize, selectedFacilities, selectedPriceRange, sortBy])

  const toggleFacility = (facility: string) => {
    setSelectedFacilities(prev => 
      prev.includes(facility)
        ? prev.filter(f => f !== facility)
        : [...prev, facility]
    )
  }

  const clearFilters = () => {
    setSelectedSize(null)
    setSelectedFacilities([])
    setSelectedPriceRange(null)
    setSortBy(null)
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (selectedSize) count++
    if (selectedFacilities.length > 0) count++
    if (selectedPriceRange) count++
    if (sortBy) count++
    return count
  }

  // Add a function to calculate average rating
  const calculateAverageRating = (pitchId: string) => {
    const pitchBookings = bookings.filter(b => b.pitchId === pitchId && b.hasRated)
    if (pitchBookings.length === 0) return 0
    const totalRating = pitchBookings.reduce((sum, booking) => sum + (booking.rating || 0), 0)
    return (totalRating / pitchBookings.length).toFixed(1)
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerSubtitle}>Find your pitch</Text>
            <Text style={styles.headerTitle}>Available Pitches</Text>
          </View>
        </View>
        <Pressable 
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Ionicons name="filter" size={24} color="#F1F0E9" />
          {getActiveFiltersCount() > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{getActiveFiltersCount()}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={theme.colors.text.secondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for pitches..."
          placeholderTextColor={theme.colors.text.secondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.colors.text.secondary} />
          </Pressable>
        ) : null}
      </View>

      {/* Active Filters */}
      {(selectedSize || selectedFacilities.length > 0 || selectedPriceRange) && (
        <View style={styles.activeFilters}>
          {selectedSize && (
            <Pressable 
              style={styles.filterTag}
              onPress={() => setSelectedSize(null)}
            >
              <Text style={styles.filterTagText}>{selectedSize}</Text>
              <Ionicons name="close" size={16} color={theme.colors.primary} />
            </Pressable>
          )}
          {selectedFacilities.map(facility => (
            <Pressable 
              key={facility}
              style={styles.filterTag}
              onPress={() => toggleFacility(facility)}
            >
              <Text style={styles.filterTagText}>{facility}</Text>
              <Ionicons name="close" size={16} color={theme.colors.primary} />
            </Pressable>
          ))}
          {selectedPriceRange && (
            <Pressable 
              style={styles.filterTag}
              onPress={() => setSelectedPriceRange(null)}
            >
              <Text style={styles.filterTagText}>{selectedPriceRange.label}</Text>
              <Ionicons name="close" size={16} color={theme.colors.primary} />
            </Pressable>
          )}
        </View>
      )}

      {/* Pitches List */}
      <ScrollView 
        style={styles.pitchesContainer}
        showsVerticalScrollIndicator={false}
      >
        {filteredPitches.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="search" size={48} color={theme.colors.text.secondary} />
            <Text style={styles.emptyStateText}>No pitches found</Text>
            <Text style={styles.emptyStateSubtext}>Try adjusting your filters</Text>
          </View>
        ) : (
          filteredPitches.map(pitch => (
            <Pressable 
              key={pitch.id} 
              style={styles.pitchCard}
              onPress={() => router.push(`/pitch/${pitch.id}`)}
            >
              <Image
                source={pitch.image}
                style={styles.pitchImage}
              />
              <View style={styles.pitchInfo}>
                <View style={styles.pitchHeader}>
                  <Text style={styles.pitchName}>{pitch.name}</Text>
                  <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={16} color="#FBC02D" />
                    <Text style={styles.ratingText}>
                      {calculateAverageRating(pitch.id)} ({bookings.filter(b => b.pitchId === pitch.id && b.hasRated).length})
                    </Text>
                  </View>
                </View>
                
                <View style={styles.locationContainer}>
                  <Ionicons name="location" size={16} color={theme.colors.text.secondary} />
                  <Text style={styles.locationText}>{pitch.location}</Text>
                </View>

                {/* Facilities */}
                <View style={styles.facilitiesContainer}>
                  {pitch.facilities.map((facility, index) => (
                    <View key={index} style={styles.facilityTag}>
                      <Text style={styles.facilityText}>{facility}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.pitchFooter}>
                  <View>
                    <Text style={styles.priceText}>{pitch.price} HUF/hour</Text>
                    <Text style={styles.sizeText}>{pitch.size}</Text>
                  </View>
                <Pressable 
                  style={styles.bookButton}
                  onPress={() => {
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
                    router.push({
                      pathname: '/pitch/book',
                      params: {
                        id: pitch.id,
                        time: '14:00' // You might want to add time selection before booking
                      }
                    })
                  }}
                >
                  <Text style={styles.bookButtonText}>Book Now</Text>
                </Pressable>
                </View>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filters</Text>
              <Pressable onPress={() => setShowFilters(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text.primary} />
              </Pressable>
            </View>

            {/* Size Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Pitch Size</Text>
              <View style={styles.filterOptions}>
                {SIZES.map(size => (
                  <Pressable
                    key={size}
                    style={[
                      styles.filterOption,
                      selectedSize === size && styles.filterOptionSelected
                    ]}
                    onPress={() => setSelectedSize(selectedSize === size ? null : size)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      selectedSize === size && styles.filterOptionTextSelected
                    ]}>{size}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Facilities Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Facilities</Text>
              <View style={styles.filterOptions}>
                {FACILITIES.map(facility => (
                  <Pressable
                    key={facility}
                    style={[
                      styles.filterOption,
                      selectedFacilities.includes(facility) && styles.filterOptionSelected
                    ]}
                    onPress={() => toggleFacility(facility)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      selectedFacilities.includes(facility) && styles.filterOptionTextSelected
                    ]}>{facility}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Price Range Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Price Range</Text>
              <View style={styles.filterOptions}>
                {PRICE_RANGES.map((range, index) => (
                  <Pressable
                    key={index}
                    style={[
                      styles.filterOption,
                      selectedPriceRange === range && styles.filterOptionSelected
                    ]}
                    onPress={() => setSelectedPriceRange(selectedPriceRange === range ? null : range)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      selectedPriceRange === range && styles.filterOptionTextSelected
                    ]}>{range.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Sorting Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Sort By</Text>
              <View style={styles.filterOptions}>
                {SORT_OPTIONS.map((option) => (
                  <Pressable
                    key={option.value}
                    style={[
                      styles.filterOption,
                      sortBy === option.value && styles.filterOptionSelected
                    ]}
                    onPress={() => setSortBy(sortBy === option.value ? null : option.value)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      sortBy === option.value && styles.filterOptionTextSelected
                    ]}>{option.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Filter Actions */}
            <View style={styles.filterActions}>
              <Pressable 
                style={styles.clearButton}
                onPress={clearFilters}
              >
                <Text style={styles.clearButtonText}>Clear All</Text>
              </Pressable>
              <Pressable 
                style={styles.applyButton}
                onPress={() => setShowFilters(false)}
              >
                <Text style={styles.applyButtonText}>Apply Filters</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    fontSize: 24,
    fontWeight: '700',
    color: '#F1F0E9',
  },
  filterButton: {
    padding: theme.spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  filterBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#E9762B',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: theme.spacing.xl,
    padding: theme.spacing.md,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: theme.spacing.lg,
  },
  searchInput: {
    flex: 1,
    marginLeft: theme.spacing.sm,
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  pitchesContainer: {
    paddingHorizontal: theme.spacing.xl,
  },
  pitchCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: theme.spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  pitchImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#F9FAFB',
  },
  pitchInfo: {
    padding: theme.spacing.md,
  },
  pitchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  pitchName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  locationText: {
    marginLeft: 4,
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  pitchFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  priceText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  bookButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: 8,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  facilitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: theme.spacing.md,
  },
  facilityTag: {
    backgroundColor: '#F0FDFA',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  facilityText: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  sizeText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: theme.spacing.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  filterSection: {
    marginBottom: theme.spacing.xl,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterOptionSelected: {
    backgroundColor: '#F0FDFA',
    borderColor: theme.colors.primary,
  },
  filterOptionText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  filterOptionTextSelected: {
    color: theme.colors.primary,
    fontWeight: '500',
  },
  filterActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.xl,
  },
  clearButton: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  clearButtonText: {
    color: theme.colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  applyButton: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
  },
  applyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  activeFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.md,
  },
  filterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 4,
  },
  filterTagText: {
    fontSize: 14,
    color: theme.colors.primary,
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
}) 