import { StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function SettingsScreen() {
  const { user, logout } = useAuth();

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Settings</ThemedText>
      {user ? (
        <>
          <ThemedText>Email: {user.email}</ThemedText>
          <ThemedText>Role: {user.role}</ThemedText>
        </>
      ) : (
        <ThemedText>You are not logged in.</ThemedText>
      )}
      <Link href="/legal/terms">
        <ThemedText style={styles.link}>Terms of Service</ThemedText>
      </Link>
      <Link href="/legal/privacy">
        <ThemedText style={styles.link}>Privacy Policy</ThemedText>
      </Link>
      <ThemedText style={styles.link}>Help Center (coming soon)</ThemedText>
      {user && (
        <ThemedText style={styles.logout} onPress={logout}>
          Log out
        </ThemedText>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  link: {
    color: '#2563eb',
    textDecorationLine: 'underline',
  },
  logout: {
    marginTop: 24,
    color: '#b91c1c',
    fontWeight: '600',
  },
});

