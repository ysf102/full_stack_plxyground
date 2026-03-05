import { Pressable, StyleSheet } from 'react-native';
import { useMemo, useState } from 'react';
import { ThemedText } from '@/components/themed-text';

export function PrimaryButton({
  label,
  onPress,
  disabled,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}) {
  const [hovered, setHovered] = useState(false);

  const base = useMemo(() => {
    const isPrimary = variant === 'primary';
    return [
      styles.button,
      isPrimary ? styles.primary : styles.secondary,
      hovered && (isPrimary ? styles.primaryHover : styles.secondaryHover),
      disabled && styles.disabled,
    ];
  }, [variant, hovered, disabled]);

  const textStyle = variant === 'primary' ? styles.primaryText : styles.secondaryText;

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [base, pressed && styles.pressed]}>
      <ThemedText style={textStyle}>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: '#2563eb',
    shadowColor: '#2563eb',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  primaryHover: {
    backgroundColor: '#1d4ed8',
    shadowOpacity: 0.5,
  },
  secondary: {
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.45)',
  },
  secondaryHover: {
    borderColor: 'rgba(96,165,250,0.75)',
  },
  pressed: {
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.6,
  },
  primaryText: {
    color: '#f9fafb',
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryText: {
    color: '#e5e7eb',
    fontWeight: '600',
    fontSize: 14,
  },
});

