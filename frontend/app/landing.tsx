import { Image, ImageBackground, ScrollView, StyleSheet, View } from 'react-native';
import { Link, Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1600&q=80';

interface FeaturedCreator {
  id: number;
  name: string;
  role: string;
  profile_slug: string;
  bio: string;
}

export default function LandingScreen() {
  const { user, loading } = useAuth();
  const [featured, setFeatured] = useState<FeaturedCreator[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/api/creators', { params: { limit: 6 } });
        setFeatured(res.data.items);
      } catch {
        // ignore for landing; we'll just skip featured grid on failure
      }
    })();
  }, []);

  if (!loading && user) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ flexGrow: 1 }}>
      <ImageBackground source={{ uri: HERO_IMAGE }} style={styles.bg} resizeMode="cover">
        <View style={styles.overlay} />
        <View style={styles.navbar}>
          <ThemedText style={styles.navLogo}>PLXYGROUND</ThemedText>
          <View style={styles.navLinks}>
            <Link href="/landing">
              <ThemedText style={styles.navLinkText}>Features</ThemedText>
            </Link>
            <Link href="/(tabs)">
              <ThemedText style={styles.navLinkText}>Creators</ThemedText>
            </Link>
            <Link href="/auth/creator-login">
              <ThemedText style={styles.navLinkText}>Login</ThemedText>
            </Link>
          </View>
        </View>
        <ThemedView style={styles.heroContent}>
          <View style={styles.heroRow}>
            <View style={styles.heroLeft}>
              <ThemedText type="title" style={styles.title}>
                Create. Compete. Inspire.
              </ThemedText>
              <ThemedText style={styles.subtitle}>
                The all-in-one platform for modern sports creators. Share your training, grow your
                community, and turn your skills into income.
              </ThemedText>
              <View style={styles.buttonsRow}>
                <Link href="/auth/creator-signup" style={[styles.button, styles.primary]}>
                  <ThemedText style={styles.buttonText}>Get started as a creator</ThemedText>
                </Link>
                <Link href="/auth/business-signup" style={[styles.button, styles.secondary]}>
                  <ThemedText style={styles.buttonTextSecondary}>I&apos;m a brand or club</ThemedText>
                </Link>
              </View>
              <View style={styles.heroStrip}>
                <ThemedText style={styles.heroStripText}>
                  10K+ creators · 500K+ fans · 2M+ views
                </ThemedText>
              </View>
            </View>
            <View style={styles.heroMediaGrid}>
              <View style={styles.heroMediaCol}>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=600&q=80',
                  }}
                  style={styles.heroMediaLarge}
                />
              </View>
              <View style={styles.heroMediaCol}>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1517832207067-4db24a2ae47c?auto=format&fit=crop&w=400&q=80',
                  }}
                  style={styles.heroMediaSmall}
                />
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=400&q=80',
                  }}
                  style={styles.heroMediaSmall}
                />
              </View>
            </View>
          </View>
        </ThemedView>
      </ImageBackground>

      <ThemedView style={styles.section}>
        <ThemedText type="title" style={styles.sectionTitle}>
          Built for sports creators
        </ThemedText>
        <View style={styles.cardGrid}>
          <View style={styles.featureCard}>
            <ThemedText type="subtitle">🎥 Content creation tools</ThemedText>
            <ThemedText>
              Upload training videos, match highlights, and behind-the-scenes sessions in seconds.
            </ThemedText>
          </View>
          <View style={styles.featureCard}>
            <ThemedText type="subtitle">📊 Performance analytics</ThemedText>
            <ThemedText>
              Track views, followers, and engagement over time to understand what really works.
            </ThemedText>
          </View>
          <View style={styles.featureCard}>
            <ThemedText type="subtitle">💰 Monetization</ThemedText>
            <ThemedText>
              Sell programs, offer coaching, and unlock exclusive content for your biggest fans.
            </ThemedText>
          </View>
          <View style={styles.featureCard}>
            <ThemedText type="subtitle">🏅 Athlete profiles</ThemedText>
            <ThemedText>
              Showcase achievements, stats, and certificates with a profile built for sports.
            </ThemedText>
          </View>
        </View>
      </ThemedView>

      {featured.length > 0 && (
        <ThemedView style={styles.section}>
          <ThemedText type="title" style={styles.sectionTitle}>
            Featured creators
          </ThemedText>
          <View style={styles.featuredGrid}>
            {featured.map((c) => (
              <View key={c.id} style={styles.creatorCard}>
                <View style={styles.creatorAvatar}>
                  <ThemedText style={styles.creatorAvatarText}>
                    {c.name
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .toUpperCase()}
                  </ThemedText>
                </View>
                <ThemedText type="subtitle">{c.name}</ThemedText>
                <ThemedText style={styles.creatorRole}>{c.role}</ThemedText>
                <ThemedText numberOfLines={2} style={styles.creatorBio}>
                  {c.bio || 'Training insights, breakdowns, and game-ready content.'}
                </ThemedText>
                <Link href={`/profile/${c.profile_slug}`}>
                  <ThemedText style={styles.creatorLink}>View profile</ThemedText>
                </Link>
              </View>
            ))}
          </View>
        </ThemedView>
      )}

      <ThemedView style={styles.section}>
        <ThemedText type="title" style={styles.sectionTitle}>
          How it works
        </ThemedText>
        <View style={styles.timeline}>
          <View style={styles.timelineItem}>
            <ThemedText style={styles.timelineStep}>01</ThemedText>
            <ThemedText type="subtitle">Create your profile</ThemedText>
            <ThemedText>Pick your sport, add your story, and claim your handle.</ThemedText>
          </View>
          <View style={styles.timelineItem}>
            <ThemedText style={styles.timelineStep}>02</ThemedText>
            <ThemedText type="subtitle">Upload content</ThemedText>
            <ThemedText>Share drills, highlights, and behind-the-scenes moments.</ThemedText>
          </View>
          <View style={styles.timelineItem}>
            <ThemedText style={styles.timelineStep}>03</ThemedText>
            <ThemedText type="subtitle">Grow your community</ThemedText>
            <ThemedText>Connect with fans, teammates, and brands in one place.</ThemedText>
          </View>
          <View style={styles.timelineItem}>
            <ThemedText style={styles.timelineStep}>04</ThemedText>
            <ThemedText type="subtitle">Monetize your skills</ThemedText>
            <ThemedText>Turn your training, knowledge, and time into real income.</ThemedText>
          </View>
        </View>
      </ThemedView>

      <ThemedView style={styles.footer}>
        <View style={styles.footerLinks}>
          <Link href="/legal/terms">
            <ThemedText style={styles.footerLinkText}>Terms</ThemedText>
          </Link>
          <Link href="/legal/privacy">
            <ThemedText style={styles.footerLinkText}>Privacy</ThemedText>
          </Link>
        </View>
        <ThemedText style={styles.footerCopy}>© {new Date().getFullYear()} PLXYGROUND</ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  bg: {
    height: 360,
    justifyContent: 'center',
  },
  navbar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  navLogo: {
    color: '#f9fafb',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
  },
  navLinks: {
    flexDirection: 'row',
    gap: 20,
  },
  navLinkText: {
    color: '#e5e7eb',
    fontSize: 13,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(2,6,23,0.82)',
  },
  heroContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
    justifyContent: 'center',
  },
  heroRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    alignItems: 'center',
  },
  heroLeft: {
    flexBasis: '52%',
    maxWidth: 520,
  },
  title: {
    color: '#f9fafb',
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    color: '#e5e7eb',
    fontSize: 16,
    marginBottom: 24,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  button: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
  },
  primary: {
    backgroundColor: '#22c55e',
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#60a5fa',
  },
  buttonText: {
    color: '#0b1120',
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: '#e5e7eb',
    fontWeight: '600',
  },
  heroStrip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(15,23,42,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.6)',
  },
  heroStripText: {
    color: '#cbd5f5',
    fontSize: 12,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  featureCard: {
    flexBasis: '48%',
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.4)',
  },
  featuredGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  creatorCard: {
    flexBasis: '48%',
    borderRadius: 16,
    padding: 12,
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.5)',
  },
  creatorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  creatorAvatarText: {
    color: '#f9fafb',
    fontWeight: '700',
  },
  creatorRole: {
    color: '#a5b4fc',
    fontSize: 12,
    marginBottom: 4,
  },
  creatorBio: {
    fontSize: 12,
    marginBottom: 6,
  },
  creatorLink: {
    color: '#60a5fa',
    fontSize: 12,
  },
  timeline: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  timelineItem: {
    flexBasis: '48%',
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(37,99,235,0.5)',
  },
  timelineStep: {
    fontSize: 12,
    fontWeight: '700',
    color: '#60a5fa',
    marginBottom: 4,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(15,23,42,0.9)',
    gap: 8,
  },
  footerLinks: {
    flexDirection: 'row',
    gap: 16,
  },
  footerLinkText: {
    color: '#93c5fd',
    textDecorationLine: 'underline',
  },
  footerCopy: {
    color: '#6b7280',
    fontSize: 12,
  },
  heroMediaGrid: {
    flexBasis: '42%',
    flexDirection: 'row',
    gap: 10,
  },
  heroMediaCol: {
    flex: 1,
    gap: 10,
  },
  heroMediaLarge: {
    width: '100%',
    height: 180,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(96,165,250,0.6)',
  },
  heroMediaSmall: {
    width: '100%',
    height: 85,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.6)',
  },
});

