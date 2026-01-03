import { View, Text, StyleSheet, Image, Pressable } from 'react-native'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'

type PageHeaderProps = {
  title: string
  showLogo?: boolean
  showNotification?: boolean
  notificationCount?: number
}

export function PageHeader({ 
  title, 
  showLogo = false, 
  showNotification = false,
  notificationCount = 0
}: PageHeaderProps) {
  return (
    <View style={styles.header}>
      {showLogo ? (
        <Image 
          source={require('../../assets/logo.png')} 
          style={styles.logo}
          resizeMode="contain"
        />
      ) : (
        <Text style={styles.title}>{title}</Text>
      )}
      
      {showNotification && (
        <Pressable 
          style={styles.notificationButton}
          onPress={() => router.push('/notifications')}
        >
          <Ionicons name="notifications" size={24} color="#F1F0E9" />
          {notificationCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {notificationCount > 99 ? '99+' : notificationCount}
              </Text>
            </View>
          )}
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
    paddingTop: 40,
    paddingBottom: theme.spacing.md,
    backgroundColor: '#41644A',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: theme.spacing.md,
  },
  logo: {
    width: 60,
    height: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#F1F0E9',
  },
  notificationButton: {
    padding: theme.spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '700',
  },
}) 