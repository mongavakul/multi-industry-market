import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  ArrowLeftRight,
  CalendarCheck,
  ChevronRight,
  Heart,
  Layers,
  MapPin,
  MessageSquare,
  Settings,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme';
import { getImageSource } from '@/utils/images';

export default function CustomerProfileScreen() {
  const insets = useSafeAreaInsets();

  const customerProfile = useAppStore((s) => s.customerProfile);
  const bookings = useAppStore((s) => s.bookings);
  const favoriteProIds = useAppStore((s) => s.favoriteProIds);
  const enrolledCourseIds = useAppStore((s) => s.enrolledCourseIds);
  const setRole = useAppStore((s) => s.setRole);

  const handleSwitchToProvider = () => {
    setRole('provider');
    router.replace('/(provider)');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top + 8, Spacing.base) },
      ]}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.pageTitle}>Account</Text>

      <Card style={styles.profileCard}>
        <View style={styles.profileRow}>
          <Image
            source={getImageSource(customerProfile.avatarKey)}
            style={styles.avatar}
          />
          <View style={styles.profileMeta}>
            <Text style={styles.name}>{customerProfile.name}</Text>
            <Text style={styles.roleDesc}>
              {customerProfile.title} · {customerProfile.company}
            </Text>
            <View style={styles.locRow}>
              <MapPin size={12} color={Colors.textMuted} />
              <Text style={styles.locText}>{customerProfile.location}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{bookings.length}</Text>
            <Text style={styles.statLabel}>Bookings</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{favoriteProIds.length}</Text>
            <Text style={styles.statLabel}>Saved Pros</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{enrolledCourseIds.length}</Text>
            <Text style={styles.statLabel}>Courses</Text>
          </View>
        </View>
      </Card>

      {/* Workspace Switcher */}
      <Pressable
        onPress={handleSwitchToProvider}
        style={({ pressed }) => [
          styles.switchCard,
          Shadows.elevated,
          pressed && styles.pressed,
        ]}>
        <View style={styles.switchIconCircle}>
          <ArrowLeftRight size={18} color={Colors.textOnDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.switchTitle}>Switch to Provider Workspace</Text>
          <Text style={styles.switchSub}>
            Manage services, bookings, client CRM & analytics
          </Text>
        </View>
        <ChevronRight size={17} color="#93C5FD" />
      </Pressable>

      {/* Grouped Navigation List */}
      <Card padded={false} style={styles.menuCard}>
        {[
          {
            icon: CalendarCheck,
            label: 'My Bookings',
            sub: `${bookings.length} scheduled & past sessions`,
            onPress: () => router.push('/(customer)/bookings'),
          },
          {
            icon: Heart,
            label: 'Saved Favorites',
            sub: `${favoriteProIds.length} bookmarked specialists`,
            onPress: () => router.push('/favorites'),
          },
          {
            icon: MessageSquare,
            label: 'Messages',
            sub: 'Direct provider conversations',
            onPress: () => router.push('/(customer)/messages'),
          },
          {
            icon: Layers,
            label: 'Business Hub',
            sub: 'Jobs, M&A listings, education, gear & communities',
            onPress: () => router.push('/hub'),
          },
          {
            icon: Settings,
            label: 'Settings & About',
            sub: 'Preferences, workspace switcher & demo controls',
            onPress: () => router.push('/settings'),
          },
        ].map((item, idx, arr) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={({ pressed }) => [
                styles.menuRow,
                idx < arr.length - 1 && styles.menuRowBorder,
                pressed && styles.rowPressed,
              ]}>
              <View style={styles.menuIconWrap}>
                <Icon size={17} color={Colors.navy} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuSub}>{item.sub}</Text>
              </View>
              <ChevronRight size={16} color={Colors.textLight} />
            </Pressable>
          );
        })}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xxl,
    gap: Spacing.base,
  },
  pageTitle: {
    fontFamily: FontFamily.extrabold,
    fontSize: 22,
    color: Colors.text,
    letterSpacing: -0.4,
  },
  profileCard: {
    gap: Spacing.base,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: Radius.full,
  },
  profileMeta: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: Colors.text,
  },
  roleDesc: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textMuted,
  },
  statsBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statVal: {
    fontFamily: FontFamily.extrabold,
    fontSize: 18,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  switchCard: {
    backgroundColor: Colors.navy,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  switchIconCircle: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.textOnDark,
  },
  switchSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textOnDarkMuted,
    marginTop: 1,
  },
  menuCard: {
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    gap: Spacing.md,
  },
  menuRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowPressed: {
    backgroundColor: Colors.surfaceSubtle,
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextWrap: {
    flex: 1,
  },
  menuLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: Colors.text,
  },
  menuSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
  pressed: {
    opacity: 0.88,
  },
});
