import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';

export function SkeletonBlock({
  height,
  width = '100%',
  radius = 12,
  style,
}: {
  height: number;
  width?: number | string;
  radius?: number;
  style?: ViewStyle;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.9] });

  return (
    <Animated.View
      style={[
        styles.block,
        { height, width, borderRadius: radius, opacity },
        style,
      ]}
    />
  );
}

export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <SkeletonBlock height={160} radius={12} />
      <SkeletonBlock height={18} style={{ marginTop: 12, width: '70%' }} radius={10} />
      <SkeletonBlock height={14} style={{ marginTop: 8, width: '95%' }} radius={10} />
      <SkeletonBlock height={14} style={{ marginTop: 6, width: '85%' }} radius={10} />
      <SkeletonBlock height={12} style={{ marginTop: 10, width: '40%' }} radius={10} />
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: 'rgba(148,163,184,0.18)',
  },
  card: {
    backgroundColor: 'rgba(15,23,42,0.88)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
  },
});

