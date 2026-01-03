import React from 'react'
import { View, Pressable, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type RatingProps = {
  maxStars?: number
  rating: number
  size?: number
  onRatingChange?: (rating: number) => void
  readonly?: boolean
}

export function Rating({ 
  maxStars = 5, 
  rating, 
  size = 20, 
  onRatingChange,
  readonly = false 
}: RatingProps) {
  return (
    <View style={styles.container}>
      {[...Array(maxStars)].map((_, index) => (
        <Pressable
          key={index}
          onPress={() => !readonly && onRatingChange?.(index + 1)}
          disabled={readonly}
        >
          <Ionicons
            name="star"
            size={size}
            color={index < rating ? '#FBC02D' : '#E5E7EB'}
          />
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 2,
  },
}) 