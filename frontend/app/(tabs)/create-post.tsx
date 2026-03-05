import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { PrimaryButton } from '@/components/ui/PrimaryButton';

const CONTENT_TYPES = ['article', 'video_embed', 'image_story'] as const;

export default function CreatePostScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [contentType, setContentType] = useState<(typeof CONTENT_TYPES)[number]>('article');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText>You need to log in to create a post.</ThemedText>
      </ThemedView>
    );
  }

  const onSubmit = async () => {
    setError(null);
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
      showToast({ type: 'success', message: 'Post submitted for moderation.' });
      router.replace('/(tabs)');
    } catch (e: any) {
      const msg = e?.response?.data?.error || 'Failed to create post.';
      setError(msg);
      showToast({ type: 'error', message: msg });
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
      <View style={{ marginTop: 8 }}>
        <PrimaryButton
          label={submitting ? 'Submitting...' : 'Submit'}
          onPress={onSubmit}
          disabled={submitting}
        />
      </View>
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
    borderColor: 'rgba(148,163,184,0.35)',
    borderRadius: 12,
    padding: 10,
    color: '#e5e7eb',
    backgroundColor: 'rgba(15,23,42,0.85)',
  },
  textarea: {
    height: 120,
    textAlignVertical: 'top',
  },
  error: {
    color: '#b91c1c',
  },
});

