import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Colors, FontFamily, Radius, Spacing } from '@/theme';

export type ButtonVariant = 'primary' | 'navy' | 'outline' | 'subtle' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const containerStyle = [
    styles.base,
    sizeStyles[size],
    variantContainerStyles[variant],
    fullWidth && styles.fullWidth,
    isDisabled && styles.disabled,
    style,
  ];

  const labelColor =
    variant === 'primary' || variant === 'navy' || variant === 'danger'
      ? Colors.textOnDark
      : variant === 'outline'
        ? Colors.navy
        : Colors.blue;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        ...containerStyle,
        pressed && !isDisabled && styles.pressed,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : (
        <View style={styles.content}>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <Text
            style={[
              styles.textBase,
              sizeTextStyles[size],
              { color: labelColor },
              textStyle,
            ]}
            numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  fullWidth: {
    width: '100%',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.45,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 6,
  },
  textBase: {
    fontFamily: FontFamily.semibold,
    letterSpacing: -0.1,
  },
});

const sizeStyles: Record<ButtonSize, ViewStyle> = {
  sm: { paddingHorizontal: Spacing.md, height: 36 },
  md: { paddingHorizontal: Spacing.base, height: 44 },
  lg: { paddingHorizontal: Spacing.lg, height: 50 },
};

const sizeTextStyles: Record<ButtonSize, TextStyle> = {
  sm: { fontSize: 13 },
  md: { fontSize: 14 },
  lg: { fontSize: 15 },
};

const variantContainerStyles: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: Colors.blueBright, borderColor: Colors.blueBright },
  navy: { backgroundColor: Colors.navy, borderColor: Colors.navy },
  outline: { backgroundColor: Colors.surface, borderColor: Colors.border },
  subtle: { backgroundColor: Colors.blueSoft, borderColor: Colors.blueSoft },
  danger: { backgroundColor: Colors.danger, borderColor: Colors.danger },
};
