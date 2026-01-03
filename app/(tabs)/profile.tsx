import { View, Text, StyleSheet, Pressable, ScrollView, Image, Alert, TextInput, ActivityIndicator } from 'react-native'
import { theme } from '../styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../contexts/AuthContext'
import { router } from 'expo-router'
import { useBookings } from '../contexts/BookingContext'
import { useInvitations } from '../contexts/InvitationContext'
import { useState, useEffect } from 'react'
import { PageHeader } from '../components/PageHeader'

const ADMIN_EMAILS = ['yahhassan854@gmail.com', 'adelsaadany1@gmail.com']

const MENU_ITEMS = [
  {
    icon: 'person-outline' as const,
    title: 'Edit Profile',
    description: 'Change your name and profile picture',
    action: () => router.push('/edit-profile'),
  },
  {
    icon: 'calendar-outline' as const,
    title: 'My Bookings',
    description: 'View your booking history',
    action: () => router.push('/bookings'),
  },
  {
    icon: 'people-outline' as const,
    title: 'My Teams',
    description: "Games you're participating in",
    action: () => router.push('/teams'),
  },
  {
    icon: 'lock-closed-outline' as const,
    title: 'Change Password',
    description: 'Update your account password',
    action: () => router.push('/change-password'),
  },
  {
    icon: 'help-circle-outline' as const,
    title: 'Help & Support',
    description: 'FAQs and contact information',
    action: () => router.push('/help'),
  },
]

export default function ProfileScreen() {
  const { user, logout, updateUserProfile, isLoading } = useAuth()
  const { getUserBookings } = useBookings()
  const { getUserInvitations } = useInvitations()
  const [isEditing, setIsEditing] = useState(false)
  const [newName, setNewName] = useState(user?.user_metadata?.name || '')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email)
  const pendingInvitations = user ? getUserInvitations(user.id).length : 0

  // Update name when user changes
  useEffect(() => {
    if (user?.user_metadata?.name) {
      setNewName(user.user_metadata.name)
    }
  }, [user])

  const userBookings = getUserBookings(user?.id || '')
  const upcomingBookings = userBookings.filter(b => b.status === 'upcoming').length
  const completedBookings = userBookings.filter(b => b.status === 'completed').length

  const handleSave = async () => {
    if (!newName.trim()) {
      Alert.alert('Error', 'Name cannot be empty')
      return
    }

    try {
      await updateUserProfile({ name: newName.trim() })
      setIsEditing(false)
      Alert.alert('Success', 'Profile updated successfully')
    } catch (error) {
      console.error('Error updating profile:', error)
      Alert.alert('Error', 'Failed to update profile')
    }
  }

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout()
              router.replace('/login')
            } catch (error) {
              Alert.alert('Error', 'Failed to logout')
            }
          },
        },
      ]
    )
  }

  // Show loading state
  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    )
  }

  // Show login prompt if no user
  if (!user) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.loginPrompt}>Please log in to view your profile</Text>
        <Pressable 
          style={styles.loginButton}
          onPress={() => router.push('/login')}
        >
          <Text style={styles.loginButtonText}>Go to Login</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <PageHeader 
        title="Profile" 
        showNotification={true}
        notificationCount={pendingInvitations}
      />

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            {!isEditing && (
              <Pressable 
                style={styles.editButton}
                onPress={() => setIsEditing(true)}
              >
                <Ionicons name="pencil" size={20} color={theme.colors.primary} />
              </Pressable>
            )}
          </View>

          <View style={styles.infoContainer}>
            {isEditing ? (
              <View style={styles.editContainer}>
                <TextInput
                  style={styles.input}
                  value={newName}
                  onChangeText={setNewName}
                  placeholder="Enter your name"
                  autoFocus
                />
                <View style={styles.editActions}>
                  <Pressable 
                    style={[styles.actionButton, styles.cancelButton]}
                    onPress={() => {
                      setNewName(user?.user_metadata?.name || '')
                      setIsEditing(false)
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>
                  <Pressable 
                    style={[styles.actionButton, styles.saveButton]}
                    onPress={handleSave}
                  >
                    <Text style={styles.saveButtonText}>Save</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Name</Text>
                  <Text style={styles.infoValue}>
                    {user?.user_metadata?.name || 'Not set'}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Email</Text>
                  <Text style={styles.infoValue}>{user?.email}</Text>
                </View>
              </>
            )}
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{upcomingBookings}</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{completedBookings}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {MENU_ITEMS.map((item, index) => (
            <Pressable 
              key={index}
              style={styles.menuItem}
              onPress={item.action}
            >
              <View style={styles.menuIcon}>
                <Ionicons name={item.icon} size={24} color="#41644A" />
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuDescription}>{item.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.text.secondary} />
            </Pressable>
          ))}

          {/* Admin Panel - Only for authorized admins */}
          {isAdmin && (
            <Pressable 
              style={styles.menuItem}
              onPress={() => router.push('/admin')}
            >
              <View style={[styles.menuIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
                <Ionicons name="shield-checkmark" size={24} color="#EF4444" />
              </View>
              <View style={styles.menuContent}>
                <Text style={[styles.menuTitle, { color: '#EF4444' }]}>Admin Panel</Text>
                <Text style={styles.menuDescription}>Manage users and system</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.text.secondary} />
            </Pressable>
          )}
        </View>

        {/* Logout Button */}
        <Pressable 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={24} color="#DC2626" />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  editButton: {
    padding: 8,
  },
  infoContainer: {
    gap: theme.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  infoValue: {
    fontSize: 16,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  editContainer: {
    gap: theme.spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    padding: theme.spacing.md,
    fontSize: 16,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.spacing.sm,
  },
  actionButton: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    color: theme.colors.text.secondary,
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: theme.spacing.lg,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  logoutText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    marginTop: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#41644A',
  },
  statLabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  menuSection: {
    backgroundColor: 'white',
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.lg,
    borderRadius: 16,
    padding: theme.spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderRadius: 12,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(65, 100, 74, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContent: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0D4715',
  },
  menuDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.md,
  },
  loginPrompt: {
    fontSize: 16,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  loginButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: 12,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
}) 