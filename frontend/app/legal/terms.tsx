import { ScrollView, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function TermsScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedView>
        <ThemedText type="title">Terms of Service</ThemedText>
        <ThemedText style={styles.body}>
          These Terms of Service govern your access to and use of PLXYGROUND. By creating an
          account or using the app, you agree to follow these rules and any updates we publish.
        </ThemedText>
        <ThemedText style={styles.heading}>Use of the service</ThemedText>
        <ThemedText style={styles.body}>
          You are responsible for the content you post. Do not post anything unlawful, hateful, or
          that you do not have the right to share. We may remove content or suspend accounts that
          violate these terms.
        </ThemedText>
        <ThemedText style={styles.heading}>Content rights</ThemedText>
        <ThemedText style={styles.body}>
          You keep ownership of the content you create. By posting, you grant PLXYGROUND and our
          partners a license to display, distribute, and promote your content within the product.
        </ThemedText>
        <ThemedText style={styles.heading}>Safety and moderation</ThemedText>
        <ThemedText style={styles.body}>
          We use a moderation queue and admin tooling to review content and user reports. We may
          take action, including removal of content or suspension of accounts, to protect the
          community.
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

