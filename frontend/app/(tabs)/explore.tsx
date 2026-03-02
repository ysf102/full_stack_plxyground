import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { api } from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface CreatorItem {
  id: number;
  name: string;
  role: string;
  bio: string;
  profile_slug: string;
}

interface ContentItem {
  id: number;
  title: string;
  body: string;
  content_type: string;
  creator_name: string;
}

export default function DiscoverScreen() {
  const [query, setQuery] = useState('');
  const [creators, setCreators] = useState<CreatorItem[]>([]);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => {
      if (query.trim().length === 0) {
        setCreators([]);
        setContent([]);
        setError(null);
        return;
      }
      const load = async () => {
        setLoading(true);
        setError(null);
        try {
          const [creatorRes, contentRes] = await Promise.all([
            api.get('/api/creators', { params: { q: query, limit: 10 } }),
            api.get('/api/content', { params: { q: query, limit: 10 } }),
          ]);
          setCreators(creatorRes.data.items);
          setContent(contentRes.data.items);
        } catch (e: any) {
          setError('Search failed. Please try again.');
        } finally {
          setLoading(false);
        }
      };
      load();
    }, 400);
    return () => clearTimeout(handle);
  }, [query]);

  return (
    <ThemedView style={styles.container}>
      <TextInput
        placeholder="Search creators and content"
        value={query}
        onChangeText={setQuery}
        style={styles.input}
      />
      {loading && (
        <View style={styles.centerRow}>
          <ActivityIndicator />
        </View>
      )}
      {error && <ThemedText style={styles.error}>{error}</ThemedText>}
      {!loading && !error && query.trim().length > 0 && creators.length === 0 && content.length === 0 && (
        <ThemedText>No results found.</ThemedText>
      )}
      <ScrollView contentContainerStyle={styles.scroll}>
        {creators.length > 0 && (
          <View style={styles.section}>
            <ThemedText type="subtitle">Creators</ThemedText>
            {creators.map((c) => (
              <View key={c.id} style={styles.row}>
                <ThemedText>{c.name}</ThemedText>
                <ThemedText style={styles.role}>{c.role}</ThemedText>
              </View>
            ))}
          </View>
        )}
        {content.length > 0 && (
          <View style={styles.section}>
            <ThemedText type="subtitle">Content</ThemedText>
            {content.map((c) => (
              <View key={c.id} style={styles.row}>
                <ThemedText>{c.title}</ThemedText>
                <ThemedText style={styles.role}>{c.creator_name}</ThemedText>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  scroll: {
    gap: 16,
  },
  section: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  role: {
    color: '#6b7280',
  },
  centerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 8,
  },
  error: {
    color: '#b91c1c',
  },
});
