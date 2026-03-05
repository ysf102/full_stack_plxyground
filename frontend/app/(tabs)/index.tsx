import { useState } from 'react';
import { Image, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import { api } from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { GlassCard } from '@/components/ui/GlassCard';
import { SkeletonCard } from '@/components/ui/Skeleton';

interface FeedItem {
  id: number;
  title: string;
  body: string;
  media_url: string;
  content_type: string;
  creator_name: string;
  created_at: string;
  is_published: number;
}

export default function FeedScreen() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const res = await api.get('/api/content', { params: { limit: 20 } });
      setItems(res.data.items);
    } catch (e: any) {
      setError('Failed to load feed.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(() => {
    load();
  });

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  if (loading) {
    return (
      <ScrollView contentContainerStyle={styles.list}>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </ScrollView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText>{error}</ThemedText>
        <ThemedText style={styles.link} onPress={load}>
          Retry
        </ThemedText>
      </ThemedView>
    );
  }

  if (items.length === 0) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText>No posts yet. Be the first to create one!</ThemedText>
        <Link href="/(tabs)/create-post">
          <ThemedText style={styles.link}>Create a post</ThemedText>
        </Link>
      </ThemedView>
    );
  }

  return (
    <ScrollView
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      contentContainerStyle={styles.list}>
      {items.map((item) => (
        <GlassCard key={item.id} style={styles.card}>
          <Image source={{ uri: item.media_url }} style={styles.media} />
          <ThemedText type="subtitle" style={styles.title}>
            {item.title}
          </ThemedText>
          <ThemedText style={styles.body}>{item.body}</ThemedText>
          <View style={styles.metaRow}>
            <ThemedText style={styles.meta}>{item.creator_name}</ThemedText>
            <ThemedText style={styles.pill}>{item.content_type}</ThemedText>
          </View>
          <Link href={`/content/${item.id}`}>
            <ThemedText style={styles.link}>View details</ThemedText>
          </Link>
        </GlassCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 16,
    gap: 16,
  },
  card: {
    // extra spacing for glass card layout
  },
  media: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: 'rgba(148,163,184,0.2)',
  },
  title: {
    marginTop: 4,
  },
  body: {
    marginTop: 6,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  meta: {
    color: '#9ca3af',
  },
  pill: {
    backgroundColor: 'rgba(96,165,250,0.18)',
    color: '#93c5fd',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    fontSize: 12,
  },
  link: {
    color: '#60a5fa',
    marginTop: 8,
  },
});
