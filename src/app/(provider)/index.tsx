import React, { useMemo } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  BadgeCheck,
  ChevronRight,
  Layers,
  MessageSquare,
  Plus,
  TrendingUp,
  UserCog,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ACTIVE_PROVIDER_ID_CONST, useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { getImageSource } from '@/utils/images';

const MONTHLY_SERIES = [
  { label: 'Jul', val: 12400 },
  { label: 'Aug', val: 13900 },
  { label: 'Sep', val: 15100 },
  { label: 'Oct', val: 14600 },
  { label: 'Nov', val: 16500 },
  { label: 'Dec', val: 18895 },
];

export default function ProviderDashboardScreen() {
  const insets = useSafeAreaInsets();

  const professionals = useAppStore((s) => s.professionals);
  const services = useAppStore((s) => s.services);
  const bookings = useAppStore((s) => s.bookings);
  const customers = useAppStore((s) => s.customers);
  const conversations = useAppStore((s) => s.conversations);

  const me = useMemo(
    () =>
      professionals.find((p) => p.id === ACTIVE_PROVIDER_ID_CONST) ??
      professionals[0],
    [professionals]
  );

  const myServices = useMemo(
    () => services.filter((s) => s.providerId === ACTIVE_PROVIDER_ID_CONST),
    [services]
  );

  const upcomingCount = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === 'pending' || b.status === 'confirmed'
      ).length,
    [bookings]
  );

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === 'pending').length,
    [bookings]
  );

  const unreadMessages = useMemo(
    () =>
      conversations
        .filter((c) => c.roleContext === 'provider' || c.roleContext === 'both')
        .reduce((acc, c) => acc + c.unreadCount, 0),
    [conversations]
  );

  const profileCompletion = useMemo(() => {
    let score = 40;
    if (me.about.trim().length > 30) score += 20;
    if (me.skills.length >= 3) score += 15;
    if (me.portfolioKeys.length >= 1) score += 15;
    if (myServices.length >= 1) score += 10;
    return Math.min(score, 100);
  }, [me, myServices]);

  const monthlyRevenue = useMemo(() => {
    const bookedSum = bookings
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .reduce((sum, b) => sum + b.price, 0);
    return 16800 + bookedSum;
  }, [bookings]);

  const recentActivity = useMemo(
    () => [
      ...bookings.slice(0, 3).map((b) => ({
        id: `act-${b.id}`,
        title:
          b.status === 'pending'
            ? `New request from ${b.customerName}`
            : b.status === 'confirmed'
              ? `Confirmed · ${b.serviceTitle}`
              : `Completed · ${b.customerName}`,
        subtitle: `${b.date} · ${b.time} · ${formatCurrency(b.price)}`,
        dotColor:
          b.status === 'pending'
            ? '#F59E0B'
            : b.status === 'confirmed'
              ? Colors.blueBright
              : Colors.success,
        route: '/(provider)/bookings' as const,
      })),
      {
        id: 'act-crm-1',
        title: 'CRM Follow-Up · Daniel Park',
        subtitle: 'Send Q4 R&D credit worksheet · Due Dec 15',
        dotColor: Colors.purple,
        route: '/customer/cust-1' as const,
      },
    ],
    [bookings]
  );

  const chartSeries = useMemo(
    () =>
      MONTHLY_SERIES.map((m, idx) =>
        idx === MONTHLY_SERIES.length - 1 ? { ...m, val: monthlyRevenue } : m
      ),
    [monthlyRevenue]
  );

  const maxVal = Math.max(...chartSeries.map((c) => c.val), 20000);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top + 8, Spacing.base) },
      ]}
      showsVerticalScrollIndicator={false}>
      {/* Top Executive Bar */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={styles.companyTag}>{me.company.toUpperCase()}</Text>
          <View style={styles.nameRow}>
            <Text style={styles.welcomeName}>{me.name}</Text>
            {me.verified ? (
              <BadgeCheck size={17} color={Colors.blueBright} />
            ) : null}
          </View>
        </View>
        <View style={styles.headerRight}>
          <Pressable
            onPress={() => router.push('/provider-messages')}
            style={styles.msgIconBtn}>
            <MessageSquare size={18} color={Colors.navy} />
            {unreadMessages > 0 ? (
              <View style={styles.msgDot}>
                <Text style={styles.msgDotText}>{unreadMessages}</Text>
              </View>
            ) : null}
          </Pressable>
          <Pressable onPress={() => router.push('/provider-edit')}>
            <Image
              source={getImageSource(me.avatarKey)}
              style={styles.avatar}
            />
          </Pressable>
        </View>
      </View>

      {/* Midnight Navy Revenue Hero Card with Real SVG Chart */}
      <View style={[styles.revenueHero, Shadows.elevated]}>
        <View style={styles.revTop}>
          <View>
            <Text style={styles.revLabel}>MONTHLY PRACTICE REVENUE</Text>
            <Text style={styles.revValue}>
              {formatCurrency(monthlyRevenue)}
            </Text>
          </View>
          <View style={styles.trendPill}>
            <TrendingUp size={12} color="#34D399" />
            <Text style={styles.trendText}>+14.2%</Text>
          </View>
        </View>

        <View style={styles.chartWrap}>
          <Svg width="100%" height={88} viewBox="0 0 300 88">
            {chartSeries.map((item, idx) => {
              const barHeight = Math.max(12, Math.round((item.val / maxVal) * 56));
              const x = idx * 50 + 12;
              const y = 62 - barHeight;
              const isLast = idx === chartSeries.length - 1;
              return (
                <React.Fragment key={item.label}>
                  <Rect
                    x={x}
                    y={y}
                    width={26}
                    height={barHeight}
                    rx={6}
                    fill={isLast ? '#60A5FA' : 'rgba(255,255,255,0.2)'}
                  />
                  <SvgText
                    x={x + 13}
                    y={80}
                    fontSize={10}
                    fontWeight={isLast ? '700' : '500'}
                    fill={isLast ? '#FFFFFF' : '#94A3B8'}
                    textAnchor="middle">
                    {item.label}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </View>

        {/* Quick Actions Strip inside Hero */}
        <View style={styles.heroActions}>
          <Pressable
            onPress={() => router.push('/(provider)/services')}
            style={({ pressed }) => [styles.heroBtn, pressed && styles.pressed]}>
            <Plus size={14} color={Colors.navy} />
            <Text style={styles.heroBtnText}>Add Service</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/provider-edit')}
            style={({ pressed }) => [
              styles.heroBtnGhost,
              pressed && styles.pressed,
            ]}>
            <UserCog size={14} color={Colors.textOnDark} />
            <Text style={styles.heroBtnGhostText}>Edit Profile</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/hub')}
            style={({ pressed }) => [
              styles.heroBtnGhost,
              pressed && styles.pressed,
            ]}>
            <Layers size={14} color={Colors.textOnDark} />
            <Text style={styles.heroBtnGhostText}>Hub</Text>
          </Pressable>
        </View>
      </View>

      {/* Unified 3-Metric Operational Card */}
      <Card padded={false} style={styles.metricsCard}>
        <Pressable
          onPress={() => router.push('/(provider)/bookings')}
          style={styles.metricCell}>
          <Text style={styles.metricVal}>{upcomingCount}</Text>
          <Text style={styles.metricLbl}>Upcoming</Text>
          <Text style={styles.metricSub}>{pendingCount} pending</Text>
        </Pressable>
        <View style={styles.metricDiv} />
        <Pressable
          onPress={() => router.push('/(provider)/customers')}
          style={styles.metricCell}>
          <Text style={styles.metricVal}>{customers.length}</Text>
          <Text style={styles.metricLbl}>Clients</Text>
          <Text style={styles.metricSub}>3 VIP active</Text>
        </Pressable>
        <View style={styles.metricDiv} />
        <Pressable
          onPress={() => router.push('/(provider)/services')}
          style={styles.metricCell}>
          <Text style={styles.metricVal}>
            {myServices.filter((s) => s.active).length}
          </Text>
          <Text style={styles.metricLbl}>Active Services</Text>
          <Text style={styles.metricSub}>{myServices.length} total</Text>
        </Pressable>
      </Card>

      {/* Profile Completion Strip */}
      <Card
        onPress={() => router.push('/provider-edit')}
        style={styles.completionCard}>
        <View style={styles.compHeader}>
          <Text style={styles.compTitle}>
            Practice Profile · {profileCompletion}% complete
          </Text>
          <ChevronRight size={16} color={Colors.textMuted} />
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[styles.progressFill, { width: `${profileCompletion}%` }]}
          />
        </View>
      </Card>

      {/* Timeline Activity Feed */}
      <View>
        <SectionHeader
          title="Recent Activity"
          actionLabel="All bookings"
          onPressAction={() => router.push('/(provider)/bookings')}
        />
        <Card padded={false} style={styles.timelineCard}>
          {recentActivity.map((act, idx) => (
            <Pressable
              key={act.id}
              onPress={() => router.push(act.route)}
              style={({ pressed }) => [
                styles.timelineRow,
                idx < recentActivity.length - 1 && styles.timelineHairline,
                pressed && styles.rowPressed,
              ]}>
              <View style={[styles.statusDot, { backgroundColor: act.dotColor }]} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.activityTitle}>{act.title}</Text>
                <Text style={styles.activitySub}>{act.subtitle}</Text>
              </View>
              <ChevronRight size={15} color={Colors.textLight} />
            </Pressable>
          ))}
        </Card>
      </View>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  companyTag: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: Colors.blueBright,
    letterSpacing: 0.9,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  welcomeName: {
    fontFamily: FontFamily.extrabold,
    fontSize: 20,
    color: Colors.text,
    letterSpacing: -0.4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  msgIconBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  msgDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: Radius.full,
    backgroundColor: Colors.blueBright,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  msgDotText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: Colors.textOnDark,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
  },
  revenueHero: {
    backgroundColor: Colors.navy,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  revTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  revLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: Colors.textOnDarkMuted,
    letterSpacing: 0.9,
  },
  revValue: {
    fontFamily: FontFamily.extrabold,
    fontSize: 30,
    color: Colors.textOnDark,
    letterSpacing: -0.8,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  trendText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: '#34D399',
    fontVariant: ['tabular-nums'],
  },
  chartWrap: {
    marginTop: 4,
  },
  heroActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
  },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.surface,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: Radius.full,
  },
  heroBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: Colors.navy,
  },
  heroBtnGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: Radius.full,
  },
  heroBtnGhostText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.textOnDark,
  },
  metricsCard: {
    flexDirection: 'row',
    paddingVertical: Spacing.base,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
  },
  metricVal: {
    fontFamily: FontFamily.extrabold,
    fontSize: 20,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  metricLbl: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.text,
    marginTop: 2,
  },
  metricSub: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },
  metricDiv: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  completionCard: {
    gap: Spacing.sm,
  },
  compHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  compTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.text,
  },
  progressTrack: {
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.full,
    backgroundColor: Colors.blueBright,
  },
  timelineCard: {
    overflow: 'hidden',
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    gap: Spacing.md,
  },
  timelineHairline: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowPressed: {
    backgroundColor: Colors.surfaceSubtle,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: Radius.full,
  },
  activityTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: Colors.text,
  },
  activitySub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textMuted,
  },
  pressed: {
    opacity: 0.85,
  },
});
