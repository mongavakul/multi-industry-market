import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { Colors, Radius, Shadows, Spacing } from '@/theme';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  padded?: boolean;
  variant?: 'elevated' | 'outlined' | 'flat';
}

export function Card({
  children,
  onPress,
  style,
  padded = true,
  variant = 'elevated',
}: CardProps) {
  const cardStyles = [
    styles.card,
    variant === 'elevated' && [styles.elevated, Shadows.card],
    variant === 'outlined' && styles.outlined,
    variant === 'flat' && styles.flat,
    padded && styles.padded,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [...cardStyles, pressed && styles.pressed]}>
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyles}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
  },
  elevated: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  outlined: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  flat: {
    backgroundColor: Colors.surfaceSubtle,
  },
  padded: {
    padding: Spacing.base,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.992 }],
  },
});
