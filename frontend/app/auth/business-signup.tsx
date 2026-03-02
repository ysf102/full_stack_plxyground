import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { Link, Redirect, useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function BusinessSignupScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) return <Redirect href="/(tabs)" />;

  const onSubmit = async () => {
    setError(null);
    if (!email || !password || !name || !slug) {
      setError('Please fill in all fields.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/business/auth/signup', {
        name,
        email,
        password,
        profile_slug: slug,
      });
      router.replace('/auth/business-login');
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Signup failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Business Signup</ThemedText>
      <TextInput
        placeholder="Organization name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <TextInput
        placeholder="Profile slug (e.g. nike)"
        value={slug}
        onChangeText={setSlug}
        style={styles.input}
      />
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
        {submitting ? 'Signing up...' : 'Sign up'}
      </ThemedText>
      <Link href="/auth/business-login">
        <ThemedText style={styles.link}>Already have an account? Log in</ThemedText>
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

