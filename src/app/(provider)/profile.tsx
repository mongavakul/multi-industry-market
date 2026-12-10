import React, { useMemo } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  ArrowLeftRight,
  BadgeCheck,
  ChevronRight,
  Layers,
  MapPin,
  MessageSquare,
  Settings,
  UserCog,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '@/components/ui/Card';
import { ACTIVE_PROVIDER_ID_CONST, useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme';
import { getImageSource } from '@/utils/images';

export default function ProviderProfileScreen() {
  const insets = useSafeAreaInsets();
  const professionals = useAppStore((s) => s.professionals);
  const services = useAppStore((s) => s.services);
  const bookings = useAppStore((s) => s.bookings);
  const conversations = useAppStore((s) => s.conversations);
  const setRole = useAppStore((s) => s.setRole);

  const me = useMemo(
    () =>
      professionals.find((p) => p.id === ACTIVE_PROVIDER_ID_CONST) ??
      professionals[0],
    [professionals]
  );

  const myServicesCount = useMemo(
    () => services.filter((s) => s.providerId === ACTIVE_PROVIDER_ID_CONST).length,
    [services]
  );

  const unreadMessages = useMemo(
    () =>
      conversations
        .filter((c) => c.roleContext === 'provider' || c.roleContext === 'both')
        .reduce((acc, c) => acc + c.unreadCount, 0),
    [conversations]
  );

  const handleSwitchToCustomer = () => {
    setRole('customer');
    router.replace('/(customer)');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top + 8, Spacing.base) },
      ]}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.pageTitle}>Practice Account</Text>

      <Card style={styles.profileCard}>
        <View style={styles.profileRow}>
          <Image source={getImageSource(me.avatarKey)} style={styles.avatar} />
          <View style={styles.profileMeta}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{me.name}</Text>
              {me.verified ? (
                <BadgeCheck size={16} color={Colors.blueBright} />
              ) : null}
            </View>
            <Text style={styles.roleDesc}>{me.designation}</Text>
            <View style={styles.locRow}>
              <MapPin size={12} color={Colors.textMuted} />
              <Text style={styles.locText}>
                {me.company} · {me.location}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{me.rating.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{myServicesCount}</Text>
            <Text style={styles.statLabel}>Services</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{bookings.length}</Text>
            <Text style={styles.statLabel}>Bookings</Text>
          </View>
        </View>
      </Card>

      <Pressable
        onPress={handleSwitchToCustomer}
        style={({ pressed }) => [
          styles.switchCard,
          Shadows.elevated,
          pressed && styles.pressed,
        ]}>
        <View style={styles.switchIconCircle}>
          <ArrowLeftRight size={18} color={Colors.textOnDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.switchTitle}>Switch to Customer Mode</Text>
          <Text style={styles.switchSub}>
            Explore marketplace, book experts & browse Business Hub
          </Text>
        </View>
        <ChevronRight size={17} color="#DBEAFE" />
      </Pressable>

      <Card padded={false} style={styles.menuCard}>
        {[
          {
            icon: UserCog,
            label: 'Manage Professional Profile',
            sub: 'Edit bio, skills, category, location & portfolio',
            onPress: () => router.push('/provider-edit'),
          },
          {
            icon: MessageSquare,
            label: 'Client Messages',
            sub:
              unreadMessages > 0
                ? `${unreadMessages} unread client inquiries`
                : 'Active client threads & inquiries',
            onPress: () => router.push('/provider-messages'),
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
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
    flexShrink: 1,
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
    backgroundColor: Colors.blueBright,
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
    backgroundColor: 'rgba(255,255,255,0.18)',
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
    color: '#DBEAFE',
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
