import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { Link, Redirect, useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function CreatorLoginScreen() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) return <Redirect href="/(tabs)" />;

  const onSubmit = async () => {
    setError(null);
    if (!email || !password) {
      setError('Please enter email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/api/auth/login', { email, password });
      const data = res.data;
      await login(
        {
          id: data.creator.id,
          name: data.creator.name,
          email: data.creator.email,
          role: data.creator.role,
          profile_slug: data.creator.profile_slug,
        },
        data.token,
      );
      router.replace('/(tabs)');
    } catch (e: any) {
      const code = e?.response?.data?.error;
      if (code === 'ACCOUNT_SUSPENDED') {
        setError('Your account is suspended. Please contact support.');
      } else {
        setError('Invalid email or password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Creator Login</ThemedText>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
      />
      {error && <ThemedText style={styles.error}>{error}</ThemedText>}
      <ThemedText style={[styles.button, submitting && styles.buttonDisabled]} onPress={onSubmit}>
        {submitting ? 'Logging in...' : 'Log in'}
      </ThemedText>
      <Link href="/auth/creator-signup">
        <ThemedText style={styles.link}>Need an account? Sign up</ThemedText>
      </Link>
      <Link href="/auth/forgot-password">
        <ThemedText style={styles.link}>Forgot your password?</ThemedText>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 10,
  },
  link: {
    color: '#2563eb',
    textDecorationLine: 'underline',
  },
  error: {
    color: '#b91c1c',
  },
  button: {
    backgroundColor: '#2563eb',
    color: '#f9fafb',
    textAlign: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});

