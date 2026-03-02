import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Link, Redirect, useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const ACCOUNT_TYPES = ['Athlete', 'Coach', 'Trainer', 'Club', 'Fan'] as const;

export default function CreatorSignupScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [accountType, setAccountType] = useState<(typeof ACCOUNT_TYPES)[number] | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sport, setSport] = useState('');
  const [level, setLevel] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [social, setSocial] = useState('');
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (user) return <Redirect href="/(tabs)" />;

  const nextFromStep1 = () => {
    setError(null);
    if (!accountType) {
      setError('Select what kind of account you want to create.');
      return;
    }
    setStep(2);
  };

  const nextFromStep2 = () => {
    setError(null);
    if (!name || !email || !password) {
      setError('Please fill in name, email, and password.');
      return;
    }
    if (!slug) {
      const auto = name.trim().toLowerCase().replace(/\s+/g, '-');
      setSlug(auto);
    }
    setStep(3);
  };

  const onSubmit = async () => {
    setError(null);
    setSuccess(null);
    if (!agree) {
      setError('You must agree to the Terms and Privacy Policy.');
      return;
    }
    if (!email || !password || !name || !slug) {
      setError('Please complete all required fields first.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/auth/signup', {
        name,
        email,
        password,
        profile_slug: slug,
        // extra profile metadata for future extensions
        sport,
        level,
        bio,
        location,
        social,
        accountType,
      });
      setSuccess('Signup successful. You can now log in as a creator.');
      router.replace('/auth/creator-login');
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Signup failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Join as a sports creator</ThemedText>
      <ThemedText style={styles.stepLabel}>Step {step} of 3</ThemedText>

      {step === 1 && (
        <>
          <ThemedText>Select the type of account you want to create.</ThemedText>
          <View style={styles.pillRow}>
            {ACCOUNT_TYPES.map((type) => (
              <ThemedText
                key={type}
                style={[
                  styles.pill,
                  accountType === type && styles.pillActive,
                ]}
                onPress={() => setAccountType(type)}>
                {type}
              </ThemedText>
            ))}
          </View>
          {error && <ThemedText style={styles.error}>{error}</ThemedText>}
          <ThemedText style={styles.button} onPress={nextFromStep1}>
            Continue
          </ThemedText>
        </>
      )}

      {step === 2 && (
        <>
          <TextInput
            placeholder="Full name"
            value={name}
            onChangeText={setName}
            style={styles.input}
            autoCapitalize="words"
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
          <TextInput
            placeholder="Sport (e.g. Football, Basketball)"
            value={sport}
            onChangeText={setSport}
            style={styles.input}
          />
          <TextInput
            placeholder="Level (Amateur, Semi-pro, Pro)"
            value={level}
            onChangeText={setLevel}
            style={styles.input}
          />
          {error && <ThemedText style={styles.error}>{error}</ThemedText>}
          <View style={styles.rowBetween}>
            <ThemedText style={styles.link} onPress={() => setStep(1)}>
              Back
            </ThemedText>
            <ThemedText style={styles.button} onPress={nextFromStep2}>
              Continue
            </ThemedText>
          </View>
        </>
      )}

      {step === 3 && (
        <>
          <TextInput
            placeholder="Handle / profile slug (e.g. sarah-johnson)"
            value={slug}
            onChangeText={setSlug}
            style={styles.input}
            autoCapitalize="none"
          />
          <TextInput
            placeholder="Short bio"
            value={bio}
            onChangeText={setBio}
            style={[styles.input, styles.textarea]}
            multiline
          />
          <TextInput
            placeholder="Location"
            value={location}
            onChangeText={setLocation}
            style={styles.input}
          />
          <TextInput
            placeholder="@instagram / @tiktok or main social link"
            value={social}
            onChangeText={setSocial}
            style={styles.input}
          />
          <View style={styles.row}>
            <ThemedText onPress={() => setAgree(!agree)} style={styles.checkbox}>
              {agree ? '☑' : '☐'}
            </ThemedText>
            <ThemedText>
              I agree to the{' '}
              <Link href="/legal/terms">
                <ThemedText style={styles.link}>Terms</ThemedText>
              </Link>{' '}
              and{' '}
              <Link href="/legal/privacy">
                <ThemedText style={styles.link}>Privacy Policy</ThemedText>
              </Link>
              .
            </ThemedText>
          </View>
          {error && <ThemedText style={styles.error}>{error}</ThemedText>}
          {success && <ThemedText style={styles.success}>{success}</ThemedText>}
          <View style={styles.rowBetween}>
            <ThemedText style={styles.link} onPress={() => setStep(2)}>
              Back
            </ThemedText>
            <ThemedText
              style={[styles.button, submitting && styles.buttonDisabled]}
              onPress={onSubmit}>
              {submitting ? 'Creating account...' : 'Finish signup'}
            </ThemedText>
          </View>
        </>
      )}
      <Link href="/auth/creator-login">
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
  stepLabel: {
    fontSize: 12,
    color: '#9ca3af',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 10,
  },
  textarea: {
    height: 90,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  checkbox: {
    fontSize: 20,
  },
  link: {
    color: '#2563eb',
    textDecorationLine: 'underline',
  },
  error: {
    color: '#b91c1c',
  },
  success: {
    color: '#166534',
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
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#4b5563',
    color: '#e5e7eb',
    fontSize: 13,
  },
  pillActive: {
    borderColor: '#22c55e',
    backgroundColor: 'rgba(34,197,94,0.2)',
  },
});

