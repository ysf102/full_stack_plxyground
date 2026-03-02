import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import { api } from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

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
      <ThemedView style={styles.center}>
        <ActivityIndicator />
      </ThemedView>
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
        <View key={item.id} style={styles.card}>
          <Image source={{ uri: item.media_url }} style={styles.media} />
          <ThemedText type="subtitle">{item.title}</ThemedText>
          <ThemedText>{item.body}</ThemedText>
          <View style={styles.metaRow}>
            <ThemedText style={styles.meta}>{item.creator_name}</ThemedText>
            <ThemedText style={styles.pill}>{item.content_type}</ThemedText>
          </View>
          <Link href={`/content/${item.id}`}>
            <ThemedText style={styles.link}>View details</ThemedText>
          </Link>
        </View>
      ))}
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
  list: {
    padding: 16,
    gap: 16,
  },
  card: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  media: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: '#e5e7eb',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  meta: {
    color: '#4b5563',
  },
  pill: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    fontSize: 12,
  },
  link: {
    color: '#2563eb',
    marginTop: 8,
  },
});
