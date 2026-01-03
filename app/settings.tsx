import { View, Text, StyleSheet, ScrollView, Pressable, Switch } from 'react-native'
import { theme } from './styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { useState } from 'react'

const SETTINGS_SECTIONS = [
  {
    title: 'Notifications',
    settings: [
      {
        title: 'Game Reminders',
        description: 'Receive reminders before your games',
        type: 'toggle' as const,
      },
      {
        title: 'Team Updates',
        description: 'Get notified when players join or leave',
        type: 'toggle' as const,
      },
    ],
  },
  {
    title: 'Account',
    settings: [
      {
        title: 'Edit Profile',
        description: 'Change your name and profile picture',
        type: 'link' as const,
        icon: 'person',
        action: () => console.log('Edit Profile'),
      },
      {
        title: 'Change Password',
        description: 'Update your account password',
        type: 'link' as const,
        icon: 'lock-closed',
        action: () => console.log('Change Password'),
      },
    ],
  },
  {
    title: 'About',
    settings: [
      {
        title: 'Terms of Service',
        type: 'link' as const,
        icon: 'document-text',
        action: () => console.log('Terms'),
      },
      {
        title: 'Privacy Policy',
        type: 'link' as const,
        icon: 'shield-checkmark',
        action: () => console.log('Privacy'),
      },
      {
        title: 'App Version',
        description: '1.0.0',
        type: 'info' as const,
      },
    ],
  },
]

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState({
    gameReminders: true,
    teamUpdates: true,
  })

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#F1F0E9" />
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Settings</Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {SETTINGS_SECTIONS.map((section, sectionIndex) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.settingsList}>
              {section.settings.map((setting, settingIndex) => (
                <View 
                  key={setting.title}
                  style={[
                    styles.settingItem,
                    settingIndex === section.settings.length - 1 && styles.lastItem
                  ]}
                >
                  {setting.type === 'link' && (
                    <Pressable
                      style={styles.settingButton}
                      onPress={setting.action}
                    >
                      <View style={styles.settingContent}>
                        <View style={styles.settingIcon}>
                          <Ionicons name={setting.icon as any} size={20} color="#41644A" />
                        </View>
                        <View style={styles.settingTexts}>
                          <Text style={styles.settingTitle}>{setting.title}</Text>
                          {setting.description && (
                            <Text style={styles.settingDescription}>{setting.description}</Text>
                          )}
                        </View>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color={theme.colors.text.secondary} />
                    </Pressable>
                  )}

                  {setting.type === 'toggle' && (
                    <View style={styles.settingContent}>
                      <View style={styles.settingTexts}>
                        <Text style={styles.settingTitle}>{setting.title}</Text>
                        <Text style={styles.settingDescription}>{setting.description}</Text>
                      </View>
                      <Switch
                        value={notifications[setting.title === 'Game Reminders' ? 'gameReminders' : 'teamUpdates']}
                        onValueChange={(value) => 
                          setNotifications(prev => ({
                            ...prev,
                            [setting.title === 'Game Reminders' ? 'gameReminders' : 'teamUpdates']: value
                          }))
                        }
                        trackColor={{ false: '#E5E7EB', true: '#41644A' }}
                      />
                    </View>
                  )}

                  {setting.type === 'info' && (
                    <View style={styles.settingContent}>
                      <Text style={styles.settingTitle}>{setting.title}</Text>
                      <Text style={styles.settingDescription}>{setting.description}</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}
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
  section: {
    padding: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#41644A',
    marginBottom: theme.spacing.md,
    textTransform: 'uppercase',
  },
  settingsList: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  settingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
  },
  settingContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(65, 100, 74, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  settingTexts: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0D4715',
  },
  settingDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
}) 