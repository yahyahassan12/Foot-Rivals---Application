import React, { useState, useEffect, useMemo } from 'react'
import { View, Text, StyleSheet, Pressable, TextInput, Image } from 'react-native'
import MapView, { Marker, PROVIDER_GOOGLE, Circle, Callout } from 'react-native-maps'
import * as Location from 'expo-location'
import { theme } from '../styles/theme'
import { PITCH_DETAILS } from '../pitch/[id]'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function LocatorScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredPitches, setFilteredPitches] = useState(Object.values(PITCH_DETAILS))
  const [lastPressTime, setLastPressTime] = useState(0)

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied')
        return
      }

      let location = await Location.getCurrentPositionAsync({})
      setLocation(location)
    })()
  }, [])

  const initialRegion = {
    latitude: location?.coords.latitude || 47.4979,  // Budapest coordinates as default
    longitude: location?.coords.longitude || 19.0402,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  }

  // Filter pitches based on search
  useEffect(() => {
    const filtered = Object.values(PITCH_DETAILS).filter(pitch => 
      pitch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pitch.location.toLowerCase().includes(searchQuery.toLowerCase())
    )
    setFilteredPitches(filtered)
  }, [searchQuery])

  const BUDAPEST_PITCH_LOCATIONS = [
    {
      ...PITCH_DETAILS['1'],
      latitude: 47.5316,  // Újpest FC Stadium
      longitude: 19.0724,
      name: 'Szusza Ferenc Stadium',
      location: 'Budapest, District IV',
      image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e',  // Make sure this URL works
    },
    {
      ...PITCH_DETAILS['2'],
      latitude: 47.4902,  // MTK Stadium
      longitude: 19.0948,
      name: 'Új Hidegkuti Nándor Stadium',
      location: 'Budapest, District VIII',
      image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e',  // Make sure this URL works
    },
    {
      ...PITCH_DETAILS['3'],
      latitude: 47.4769,  // Groupama Arena (FTC)
      longitude: 19.0952,
      name: 'Groupama Arena',
      location: 'Budapest, District IX',
      image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e',  // Make sure this URL works
    },
    {
      ...PITCH_DETAILS['1'],
      id: '4',
      name: 'Bozsik Aréna',
      location: 'Budapest, District XIX',
      latitude: 47.4462,  // Kispest
      longitude: 19.1510,
      image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e',  // Make sure this URL works
    },
    {
      ...PITCH_DETAILS['2'],
      id: '5',
      name: 'Vasas Fáy Street Stadium',
      location: 'Budapest, District XIII',
      latitude: 47.5429,
      longitude: 19.0720,
      image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e',  // Make sure this URL works
    },
    {
      ...PITCH_DETAILS['3'],
      id: '6',
      name: 'BVSC Stadium',
      location: 'Budapest, District XIV',
      latitude: 47.5107,
      longitude: 19.1006,
      image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e',  // Make sure this URL works
    },
    {
      ...PITCH_DETAILS['1'],
      id: '7',
      name: 'Budafoki MTE Stadium',
      location: 'Budapest, District XXII',
      latitude: 47.4250,
      longitude: 19.0369,
      image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e',  // Make sure this URL works
    }
  ]

  // Memoize the pitch locations to prevent unnecessary re-renders
  const memoizedPitchLocations = useMemo(() => {
    return searchQuery
      ? BUDAPEST_PITCH_LOCATIONS.filter(pitch => 
          pitch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          pitch.location.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : BUDAPEST_PITCH_LOCATIONS
  }, [searchQuery])

  return (
    <View style={styles.container}>
      {errorMsg ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : (
        <>
          <MapView 
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={initialRegion}
            showsUserLocation
            showsMyLocationButton
          >
            {memoizedPitchLocations.map((pitch) => (
              <Marker
                key={pitch.id}
                coordinate={{
                  latitude: pitch.latitude,
                  longitude: pitch.longitude,
                }}
                pinColor="#FF4444"
                title={pitch.name}
                description={pitch.location}
                onCalloutPress={() => router.push(`/pitch/${pitch.id}`)}
              />
            ))}
          </MapView>

          <View style={styles.searchBar}>
            <View style={styles.searchBarContent}>
              <Ionicons name="search" size={20} color="#5F6368" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search pitches..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#5F6368"
              />
              {searchQuery !== '' && (
                <Pressable onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#5F6368" />
                </Pressable>
              )}
            </View>
          </View>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  map: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  errorText: {
    color: theme.colors.text.secondary,
    textAlign: 'center',
    fontSize: 16,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,  // Add fixed width
    height: 24, // Add fixed height
  },
  marker: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    backgroundColor: '#FF4444',
    borderWidth: 0,
  },
  searchBar: {
    position: 'absolute',
    top: 48,
    left: theme.spacing.lg,
    right: theme.spacing.lg,
  },
  searchBarContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#202124',
    padding: 0,
    height: 20,
  },
  calloutContainer: {
    backgroundColor: 'rgba(32, 33, 36, 0.95)',
    borderRadius: 12,
    width: 240,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  calloutImage: {
    width: '100%',
    height: 120,
    backgroundColor: '#2C2C2C',
  },
  calloutContent: {
    padding: 12,
  },
  calloutTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: '500',
    color: 'white',
  },
  reviews: {
    fontSize: 14,
    color: '#9AA0A6',
    marginLeft: 2,
  },
}) 