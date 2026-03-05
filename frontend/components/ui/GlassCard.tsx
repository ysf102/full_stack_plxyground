import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { useMemo, useState } from 'react';

export function GlassCard({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  const cardStyle = useMemo(
    () => [
      styles.card,
      hovered && styles.cardHover,
      style,
    ],
    [hovered, style],
  );

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [cardStyle, pressed && styles.cardPressed]}>
      <View>{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(15,23,42,0.88)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.35)',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
  },
  cardHover: {
    borderColor: 'rgba(96,165,250,0.75)',
    shadowOpacity: 0.28,
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
  },
});

