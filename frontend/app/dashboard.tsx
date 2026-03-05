import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Link, Redirect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface Snapshot {
  followers: number;
  viewsThisWeek: number;
  revenueThisMonth: number;
  engagementRate: number;
}

interface RecentItem {
  id: number;
  title: string;
  created_at: string;
}

export default function DashboardScreen() {
  const { user, loading, logout } = useAuth();
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [recent, setRecent] = useState<RecentItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user) {
        setBusy(false);
        return;
      }
      setError(null);
      try {
        const profileRes = await api.get(`/api/creators/${user.id}`);
        const content = profileRes.data.content as RecentItem[];
        const lastWeek = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const viewsThisWeek = content.filter((c) => new Date(c.created_at).getTime() >= lastWeek)
          .length;
        setSnapshot({
          followers: Math.max(12, content.length * 3), // simple demo metric
          viewsThisWeek,
          revenueThisMonth: 0,
          engagementRate: content.length ? Math.min(48, content.length * 3) : 12,
        });
        setRecent(content.slice(0, 5));
      } catch (e: any) {
        setError('Unable to load dashboard data.');
      } finally {
        setBusy(false);
      }
    };
    load();
  }, [user]);

  if (loading || busy) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (!user) {
    return <Redirect href="/landing" />;
  }

  return (
    <ThemedView style={styles.root}>
      <View style={styles.sidebar}>
        <Link href="/landing">
          <ThemedText style={styles.logo}>PLXYGROUND</ThemedText>
        </Link>
        <View style={styles.navSection}>
          <ThemedText style={[styles.navItem, styles.navItemActive]}>Dashboard</ThemedText>
          <Link href="/(tabs)" style={styles.navItemLink}>
            <ThemedText style={styles.navItem}>My content</ThemedText>
          </Link>
          <Link href="/(tabs)/create-post" style={styles.navItemLink}>
            <ThemedText style={styles.navItem}>Upload</ThemedText>
          </Link>
          <Link href="/analytics" style={styles.navItemLink}>
            <ThemedText style={styles.navItem}>Analytics</ThemedText>
          </Link>
          <Link href="/(tabs)/settings" style={styles.navItemLink}>
            <ThemedText style={styles.navItem}>Settings</ThemedText>
          </Link>
        </View>
        <View style={styles.sidebarFooter}>
          <ThemedText style={styles.sidebarUser}>{user.name}</ThemedText>
          <ThemedText style={styles.sidebarRole}>{user.role}</ThemedText>
          <ThemedText style={styles.logout} onPress={logout}>
            Logout
          </ThemedText>
        </View>
      </View>

      <View style={styles.main}>
        <View style={styles.topbar}>
          <View>
            <ThemedText style={styles.topTitle}>Creator Dashboard</ThemedText>
            <ThemedText style={styles.topSubtitle}>
              Welcome back, {user.name.split(' ')[0]}!
            </ThemedText>
          </View>
          <Link href="/(tabs)/create-post">
            <ThemedText style={styles.uploadButton}>Upload Content</ThemedText>
          </Link>
        </View>

        <ScrollView contentContainerStyle={styles.mainScroll}>
          {error && <ThemedText style={styles.error}>{error}</ThemedText>}
          {snapshot && (
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <ThemedText style={styles.kpiLabel}>Followers</ThemedText>
                <ThemedText style={styles.kpiValue}>{snapshot.followers}</ThemedText>
              </View>
              <View style={styles.kpiCard}>
                <ThemedText style={styles.kpiLabel}>Views (7 days)</ThemedText>
                <ThemedText style={styles.kpiValue}>{snapshot.viewsThisWeek}</ThemedText>
              </View>
              <View style={styles.kpiCard}>
                <ThemedText style={styles.kpiLabel}>Revenue (this month)</ThemedText>
                <ThemedText style={styles.kpiValue}>
                  ${snapshot.revenueThisMonth.toFixed(0)}
                </ThemedText>
              </View>
              <View style={styles.kpiCard}>
                <ThemedText style={styles.kpiLabel}>Engagement</ThemedText>
                <ThemedText style={styles.kpiValue}>{snapshot.engagementRate}%</ThemedText>
              </View>
            </View>
          )}

          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Recent content</ThemedText>
            <Link href="/(tabs)">
              <ThemedText style={styles.link}>View all</ThemedText>
            </Link>
          </View>

          <View style={styles.section}>
            {recent.length === 0 && <ThemedText>No recent posts yet.</ThemedText>}
            {recent.map((item) => (
              <View key={item.id} style={styles.recentCard}>
                <View>
                  <ThemedText style={styles.recentTitle}>{item.title}</ThemedText>
                  <ThemedText style={styles.recentMeta}>
                    {new Date(item.created_at).toLocaleString()}
                  </ThemedText>
                </View>
                <Link href={`/content/${item.id}`}>
                  <ThemedText style={styles.link}>Open</ThemedText>
                </Link>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 220,
    backgroundColor: '#020617',
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderRightWidth: 1,
    borderRightColor: '#111827',
    justifyContent: 'space-between',
  },
  logo: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
  },
  navSection: {
    marginTop: 24,
    gap: 8,
  },
  navItemLink: {
    textDecorationLine: 'none',
  },
  navItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    color: '#e5e7eb',
  },
  navItemActive: {
    backgroundColor: '#1d4ed8',
  },
  sidebarFooter: {
    gap: 4,
  },
  sidebarUser: {
    fontWeight: '600',
  },
  sidebarRole: {
    fontSize: 12,
    color: '#9ca3af',
  },
  logout: {
    marginTop: 4,
    color: '#f97373',
    fontSize: 12,
  },
  main: {
    flex: 1,
    backgroundColor: '#020617',
  },
  topbar: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#111827',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  topSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
  },
  uploadButton: {
    backgroundColor: '#2563eb',
    color: '#f9fafb',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    fontWeight: '600',
    fontSize: 13,
  },
  mainScroll: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  error: {
    color: '#b91c1c',
  },
  kpiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  kpiCard: {
    flexBasis: '48%',
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(37,99,235,0.5)',
  },
  kpiLabel: {
    fontSize: 12,
    color: '#9ca3af',
  },
  kpiValue: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '700',
  },
  quickActions: {
    marginTop: 4,
    gap: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#4b5563',
    backgroundColor: 'rgba(15,23,42,0.9)',
  },
  sectionHeader: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  section: {
    marginTop: 8,
    gap: 8,
  },
  recentCard: {
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,1)',
  },
  recentTitle: {
    fontWeight: '600',
  },
  recentMeta: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  link: {
    color: '#60a5fa',
    marginTop: 4,
    fontSize: 12,
  },
});

