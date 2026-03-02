import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, View } from 'react-native';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface ProfileResponse {
  creator: {
    id: number;
    name: string;
    role: string;
    bio: string;
    location: string;
    profile_slug: string;
    social_links?: string;
  };
  content: {
    id: number;
    title: string;
    body: string;
    media_url: string;
    content_type: string;
  }[];
}

export default function ProfileScreen() {
  const { user } = useAuth();
  const [data, setData] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      setError(null);
      try {
        const res = await api.get(`/api/creators/${user.id}`);
        setData(res.data);
      } catch (e: any) {
        setError('Failed to load profile.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (!user) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText>Please log in to view your profile.</ThemedText>
      </ThemedView>
    );
  }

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

  if (!data) return null;

  const socials = data.creator.social_links ? JSON.parse(data.creator.social_links) : {};

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <ThemedText style={styles.avatarText}>
            {data.creator.name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .toUpperCase()}
          </ThemedText>
        </View>
        <View style={styles.headerText}>
          <ThemedText type="title">{data.creator.name}</ThemedText>
          <ThemedText>
            {data.creator.role} • {data.creator.location || 'Unknown'}
          </ThemedText>
          <ThemedText style={styles.slug}>@{data.creator.profile_slug}</ThemedText>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <ThemedText style={styles.statLabel}>Posts</ThemedText>
          <ThemedText style={styles.statValue}>{data.content.length}</ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText style={styles.statLabel}>Followers</ThemedText>
          <ThemedText style={styles.statValue}>
            {Math.max(12, data.content.length * 3)}
          </ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText style={styles.statLabel}>Programs sold</ThemedText>
          <ThemedText style={styles.statValue}>0</ThemedText>
        </View>
      </View>

      <ThemedText style={styles.sectionTitle}>Bio</ThemedText>
      <ThemedText>{data.creator.bio || 'No bio yet.'}</ThemedText>

      <ThemedText style={styles.sectionTitle}>Socials</ThemedText>
      {Object.keys(socials).length === 0 && <ThemedText>No social links yet.</ThemedText>}
      {Object.entries(socials).map(([key, value]) => (
        <ThemedText key={key}>
          {key}: {String(value)}
        </ThemedText>
      ))}

      <ThemedText style={styles.sectionTitle}>Published posts</ThemedText>
      {data.content.length === 0 && <ThemedText>No published posts yet.</ThemedText>}
      {data.content.map((post) => (
        <View key={post.id} style={styles.card}>
          <Image source={{ uri: post.media_url }} style={styles.media} />
          <ThemedText type="subtitle">{post.title}</ThemedText>
          <ThemedText>{post.body}</ThemedText>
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
  container: {
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#f9fafb',
    fontWeight: '700',
  },
  headerText: {
    gap: 4,
  },
  slug: {
    color: '#9ca3af',
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  statCard: {
    flexBasis: '30%',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(37,99,235,0.5)',
  },
  statLabel: {
    fontSize: 11,
    color: '#9ca3af',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  sectionTitle: {
    marginTop: 16,
    fontWeight: '600',
  },
  card: {
    marginTop: 8,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
  },
  media: {
    width: '100%',
    height: 140,
    borderRadius: 8,
    marginBottom: 8,
  },
});

