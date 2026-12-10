import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Colors, FontFamily, Radius, Spacing } from '@/theme';

export type BadgeVariant =
  | 'primary'
  | 'navy'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral'
  | 'purple';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

const VARIANT_MAP: Record<BadgeVariant, { bg: string; text: string }> = {
  primary: { bg: Colors.blueSoft, text: Colors.blue },
  navy: { bg: Colors.navy, text: Colors.textOnDark },
  success: { bg: Colors.successSoft, text: Colors.success },
  warning: { bg: Colors.warningSoft, text: Colors.warning },
  danger: { bg: Colors.dangerSoft, text: Colors.danger },
  neutral: { bg: Colors.surfaceSubtle, text: Colors.textSecondary },
  purple: { bg: Colors.purpleSoft, text: Colors.purple },
};

export function Badge({ label, variant = 'primary', icon, style }: BadgeProps) {
  const palette = VARIANT_MAP[variant];
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.bg },
        style,
      ]}>
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <Text style={[styles.label, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  iconWrap: {
    marginRight: 4,
  },
  label: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    letterSpacing: 0.1,
  },
});
