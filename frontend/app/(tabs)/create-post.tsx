import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/AuthContext';

const CONTENT_TYPES = ['article', 'video_embed', 'image_story'] as const;

export default function CreatePostScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [contentType, setContentType] = useState<(typeof CONTENT_TYPES)[number]>('article');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!user) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText>You need to log in to create a post.</ThemedText>
      </ThemedView>
    );
  }

  const onSubmit = async () => {
    setError(null);
    setSuccess(null);
    if (!mediaUrl) {
      setError('Media URL is required.');
      return;
    }
    if (!title || !body) {
      setError('Title and body are required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/content', {
        title,
        body,
        media_url: mediaUrl,
        content_type: contentType,
      });
      setSuccess('Post submitted for moderation.');
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Failed to create post.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Create Post</ThemedText>
      <TextInput
        placeholder="Title"
        value={title}
        onChangeText={setTitle}
        style={styles.input}
      />
      <TextInput
        placeholder="Media URL (required)"
        value={mediaUrl}
        onChangeText={setMediaUrl}
        style={styles.input}
        autoCapitalize="none"
      />
      <TextInput
        placeholder="Body"
        value={body}
        onChangeText={setBody}
        style={[styles.input, styles.textarea]}
        multiline
      />
      <TextInput
        placeholder="Content type (article|video_embed|image_story)"
        value={contentType}
        onChangeText={(value) =>
          setContentType(
            (CONTENT_TYPES.includes(value as any) ? value : 'article') as (typeof CONTENT_TYPES)[number],
          )
        }
        style={styles.input}
      />
      {error && <ThemedText style={styles.error}>{error}</ThemedText>}
      {success && <ThemedText style={styles.success}>{success}</ThemedText>}
      <ThemedText style={[styles.button, submitting && styles.buttonDisabled]} onPress={onSubmit}>
        {submitting ? 'Submitting...' : 'Submit'}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 10,
  },
  textarea: {
    height: 120,
    textAlignVertical: 'top',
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
  error: {
    color: '#b91c1c',
  },
  success: {
    color: '#166534',
  },
});

