import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/AuthContext';

interface ContentItem {
  id: number;
  title: string;
  body: string;
  media_url: string;
  content_type: string;
  creator_id: number;
  creator_name: string;
  created_at: string;
}

export default function ContentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [item, setItem] = useState<ContentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setError(null);
      try {
        const res = await api.get(`/api/content/${id}`);
        setItem(res.data);
      } catch (e: any) {
        if (e?.response?.status === 404) {
          setError('Post not found.');
        } else {
          setError('Failed to load post.');
        }
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  const canEdit = user && item && user.id === item.creator_id;

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText>{error}</ThemedText>
      </ThemedView>
    );
  }

  if (!item) return null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={{ uri: item.media_url }} style={styles.media} />
      <ThemedText type="title" style={styles.title}>
        {item.title}
      </ThemedText>
      <ThemedText style={styles.meta}>
        {item.creator_name} • {item.content_type}
      </ThemedText>
      <ThemedText style={styles.body}>{item.body}</ThemedText>
      {canEdit && (
        <View style={styles.actionsRow}>
          <ThemedText
            style={styles.link}
            onPress={() => router.push(`/content/${item.id}/edit` as any)}>
            Edit
          </ThemedText>
        </View>
      )}
    </ScrollView>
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
    padding: 16,
    gap: 12,
  },
  media: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    backgroundColor: '#e5e7eb',
  },
  title: {
    marginTop: 12,
  },
  meta: {
    color: '#4b5563',
  },
  body: {
    marginTop: 12,
  },
  actionsRow: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 16,
  },
  link: {
    color: '#2563eb',
  },
});

