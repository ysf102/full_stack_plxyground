import { ScrollView, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function PrivacyScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedView>
        <ThemedText type="title">Privacy Policy</ThemedText>
        <ThemedText style={styles.body}>
          This Privacy Policy explains how PLXYGROUND collects, uses, and protects your
          information.
        </ThemedText>
        <ThemedText style={styles.heading}>Data we collect</ThemedText>
        <ThemedText style={styles.body}>
          We collect account details such as your name, email, and profile information, along with
          content you choose to publish and basic analytics about how you use the app.
        </ThemedText>
        <ThemedText style={styles.heading}>How we use data</ThemedText>
        <ThemedText style={styles.body}>
          We use data to run the service, secure accounts, show your content, and improve PLXYGROUND
          features. We may use aggregated, de-identified data for analytics.
        </ThemedText>
        <ThemedText style={styles.heading}>Your choices</ThemedText>
        <ThemedText style={styles.body}>
          You can update your profile, delete content you own, and request that we deactivate your
          account. Some information may be retained for legal or security reasons.
        </ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  body: {
    marginTop: 8,
    marginBottom: 8,
  },
  heading: {
    marginTop: 12,
    fontWeight: '600',
  },
});

