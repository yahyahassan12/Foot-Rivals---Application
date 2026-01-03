import { View, Text, StyleSheet, ScrollView, Pressable, Linking } from 'react-native'
import { theme } from './styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'

const FAQ_ITEMS = [
  {
    question: 'How do I book a pitch?',
    answer: 'Go to the Book Pitch tab, select your preferred pitch, choose an available time slot, and follow the booking process. You can make it public if you want others to join.',
  },
  {
    question: 'How do I join a game?',
    answer: 'Visit the Team Up tab to see available public games. Click on any game to view details and join if spots are available.',
  },
  {
    question: 'Can I cancel my booking?',
    answer: 'Yes, you can cancel your booking from the My Bookings section in your profile. Please note that cancellations should be made at least 24 hours in advance.',
  },
  {
    question: 'How do I leave a game I joined?',
    answer: 'Go to My Teams in your profile, find the game you want to leave, and click the Leave Game button.',
  },
]

const CONTACT_METHODS = [
  {
    title: 'Email Support',
    description: 'Get help via email',
    icon: 'mail',
    action: () => Linking.openURL('mailto:support@footrivals.com'),
  },
  {
    title: 'WhatsApp',
    description: 'Chat with us on WhatsApp',
    icon: 'logo-whatsapp',
    action: () => Linking.openURL('https://wa.me/1234567890'),
  },
  {
    title: 'Call Us',
    description: 'Available 9 AM - 6 PM',
    icon: 'call',
    action: () => Linking.openURL('tel:+1234567890'),
  },
]

export default function HelpScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#F1F0E9" />
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Help & Support</Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          <View style={styles.faqList}>
            {FAQ_ITEMS.map((item, index) => (
              <View 
                key={index} 
                style={[
                  styles.faqItem,
                  index === FAQ_ITEMS.length - 1 && styles.lastItem
                ]}
              >
                <Text style={styles.question}>{item.question}</Text>
                <Text style={styles.answer}>{item.answer}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          <View style={styles.contactList}>
            {CONTACT_METHODS.map((method, index) => (
              <Pressable
                key={index}
                style={[
                  styles.contactItem,
                  index === CONTACT_METHODS.length - 1 && styles.lastItem
                ]}
                onPress={method.action}
              >
                <View style={styles.contactIcon}>
                  <Ionicons name={method.icon as any} size={24} color="#41644A" />
                </View>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactTitle}>{method.title}</Text>
                  <Text style={styles.contactDescription}>{method.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.colors.text.secondary} />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Additional Help */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Resources</Text>
          <View style={styles.resourcesList}>
            <Pressable style={styles.resourceButton}>
              <Text style={styles.resourceText}>View Tutorial</Text>
            </Pressable>
            <Pressable style={styles.resourceButton}>
              <Text style={styles.resourceText}>Booking Guidelines</Text>
            </Pressable>
          </View>
        </View>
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
  faqList: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
  },
  faqItem: {
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  question: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0D4715',
    marginBottom: theme.spacing.sm,
  },
  answer: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  contactList: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(65, 100, 74, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0D4715',
  },
  contactDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  resourcesList: {
    gap: theme.spacing.md,
  },
  resourceButton: {
    backgroundColor: 'white',
    padding: theme.spacing.lg,
    borderRadius: 12,
    alignItems: 'center',
  },
  resourceText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#41644A',
  },
}) 