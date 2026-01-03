import React, { useState } from 'react'
import { View, StyleSheet, Pressable, Text, Modal, ScrollView } from 'react-native'
import { Calendar, CalendarProps } from 'react-native-calendars'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'

type DatePickerProps = {
  selectedDate: Date | null
  onDateChange: (date: Date) => void
  minDate?: Date
  maxDate?: Date
  markedDates?: { [key: string]: { marked?: boolean; selected?: boolean; disabled?: boolean } }
}

export function DatePicker({ selectedDate, onDateChange, minDate, maxDate, markedDates }: DatePickerProps) {
  const [showModal, setShowModal] = useState(false)

  const formatDateForCalendar = (date: Date | null): string => {
    if (!date) return ''
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const parseCalendarDate = (dateString: string): Date => {
    const [year, month, day] = dateString.split('-').map(Number)
    return new Date(year, month - 1, day)
  }

  const handleDayPress = (day: { dateString: string }) => {
    const selectedDateObj = parseCalendarDate(day.dateString)
    onDateChange(selectedDateObj)
    setShowModal(false)
  }

  const selectedDateString = formatDateForCalendar(selectedDate)
  const minDateString = minDate ? formatDateForCalendar(minDate) : undefined
  const maxDateString = maxDate ? formatDateForCalendar(maxDate) : undefined

  const markedDatesConfig: CalendarProps['markedDates'] = {
    ...markedDates,
    [selectedDateString]: {
      selected: true,
      selectedColor: theme.colors.primary,
      ...markedDates?.[selectedDateString],
    },
  }

  return (
    <View>
      <Pressable 
        style={styles.dateButton}
        onPress={() => setShowModal(true)}
      >
        <View style={styles.dateButtonContent}>
          <Ionicons name="calendar-outline" size={24} color={theme.colors.primary} />
          <View style={styles.dateButtonTextContainer}>
            <Text style={styles.dateButtonLabel}>Date</Text>
            <Text style={styles.dateButtonText}>
              {selectedDate 
                ? selectedDate.toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric',
                    year: 'numeric'
                  })
                : 'Select a date'
              }
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.colors.text.secondary} />
      </Pressable>

      <Modal
        visible={showModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.headerText}>Select Date</Text>
              <Pressable 
                style={styles.closeButton}
                onPress={() => setShowModal(false)}
              >
                <Ionicons name="close" size={24} color={theme.colors.text.primary} />
              </Pressable>
            </View>
            
            <ScrollView style={styles.calendarContainer}>
              <Calendar
                current={selectedDateString || formatDateForCalendar(new Date())}
                minDate={minDateString}
                maxDate={maxDateString}
                onDayPress={handleDayPress}
                markedDates={markedDatesConfig}
                markingType="simple"
                theme={{
                  backgroundColor: '#ffffff',
                  calendarBackground: '#ffffff',
                  textSectionTitleColor: theme.colors.text.secondary,
                  selectedDayBackgroundColor: theme.colors.primary,
                  selectedDayTextColor: '#ffffff',
                  todayTextColor: theme.colors.primary,
                  dayTextColor: theme.colors.text.primary,
                  textDisabledColor: '#d9e1e8',
                  dotColor: theme.colors.primary,
                  selectedDotColor: '#ffffff',
                  arrowColor: theme.colors.primary,
                  monthTextColor: theme.colors.text.primary,
                  textDayFontWeight: '500',
                  textMonthFontWeight: '600',
                  textDayHeaderFontWeight: '600',
                  textDayFontSize: 16,
                  textMonthFontSize: 18,
                  textDayHeaderFontSize: 14,
                }}
                style={styles.calendar}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: theme.spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.sm,
  },
  dateButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dateButtonTextContainer: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  dateButtonLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  dateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: theme.spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerText: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  closeButton: {
    padding: 4,
  },
  calendarContainer: {
    maxHeight: 500,
  },
  calendar: {
    borderRadius: 12,
    padding: theme.spacing.md,
  },
}) 