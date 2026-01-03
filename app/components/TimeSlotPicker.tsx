import React from 'react'
import { View, StyleSheet, Pressable, Text, ScrollView } from 'react-native'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'

type TimeSlot = {
  time: string
  available: boolean
  label?: string
}

type TimeSlotPickerProps = {
  availableTimes: string[]
  selectedTime: string | null
  onTimeSelect: (time: string) => void
  duration?: number
}

// Generate time slots with labels
const generateTimeSlots = (availableTimes: string[], duration: number = 1): TimeSlot[] => {
  return availableTimes.map(time => {
    const [hours, minutes] = time.split(':').map(Number)
    const date = new Date()
    date.setHours(hours, minutes, 0, 0)
    
    // Create end time
    const endDate = new Date(date.getTime() + duration * 60 * 60 * 1000)
    const endHours = endDate.getHours()
    const endMinutes = endDate.getMinutes()
    const endTime = `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`
    
    return {
      time,
      available: true,
      label: endTime,
    }
  })
}

export function TimeSlotPicker({ availableTimes, selectedTime, onTimeSelect, duration = 1 }: TimeSlotPickerProps) {
  const timeSlots = generateTimeSlots(availableTimes, duration)

  if (availableTimes.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="time-outline" size={48} color={theme.colors.text.secondary} />
        <Text style={styles.emptyText}>No available time slots</Text>
        <Text style={styles.emptySubtext}>Try selecting a different date</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {timeSlots.map((slot, index) => {
          const isSelected = selectedTime === slot.time
          return (
            <Pressable
              key={index}
              style={[
                styles.timeSlot,
                isSelected && styles.timeSlotSelected,
                !slot.available && styles.timeSlotDisabled
              ]}
              onPress={() => slot.available && onTimeSelect(slot.time)}
              disabled={!slot.available}
            >
              <View style={styles.timeSlotContent}>
                <Text style={[
                  styles.timeText,
                  isSelected && styles.timeTextSelected,
                  !slot.available && styles.timeTextDisabled
                ]}>
                  {slot.time}
                </Text>
                {slot.label && (
                  <Text style={[
                    styles.timeLabel,
                    isSelected && styles.timeLabelSelected
                  ]}>
                    Ends {slot.label}
                  </Text>
                )}
              </View>
              {isSelected && (
                <View style={styles.selectedIndicator}>
                  <Ionicons name="checkmark-circle" size={20} color="white" />
                </View>
              )}
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.sm,
  },
  scrollContent: {
    paddingVertical: theme.spacing.xs,
    gap: theme.spacing.sm,
  },
  timeSlot: {
    backgroundColor: '#F9FAFB',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.border,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
    position: 'relative',
  },
  timeSlotSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  timeSlotDisabled: {
    opacity: 0.4,
  },
  timeSlotContent: {
    alignItems: 'center',
  },
  timeText: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  timeTextSelected: {
    color: 'white',
  },
  timeTextDisabled: {
    color: theme.colors.text.secondary,
  },
  timeLabel: {
    fontSize: 11,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  timeLabelSelected: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: theme.spacing.xl * 2,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: theme.spacing.md,
  },
  emptySubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
})

