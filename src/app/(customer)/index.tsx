import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  GraduationCap,
  Heart,
  MapPin,
  Package,
  Search,
  Users,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfessionalCard } from '@/components/marketplace/ProfessionalCard';
import { Card } from '@/components/ui/Card';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme';
import { USLocation } from '@/types';
import { formatCurrency, formatDuration } from '@/utils/format';
import { getImageSource } from '@/utils/images';

const US_LOCATIONS: USLocation[] = [
  'New York, NY',
  'Los Angeles, CA',
  'Chicago, IL',
  'Houston, TX',
  'Miami, FL',
  'All Locations',
];

export default function CustomerHomeScreen() {
  const insets = useSafeAreaInsets();
  const [locationModalVisible, setLocationModalVisible] = useState(false);

  const customerProfile = useAppStore((s) => s.customerProfile);
  const selectedLocation = useAppStore((s) => s.selectedLocation);
  const setSelectedLocation = useAppStore((s) => s.setSelectedLocation);
  const categories = useAppStore((s) => s.categories);
  const professionals = useAppStore((s) => s.professionals);
  const services = useAppStore((s) => s.services);
  const favoriteProIds = useAppStore((s) => s.favoriteProIds);
  const recentlyViewedProIds = useAppStore((s) => s.recentlyViewedProIds);
  const toggleFavoritePro = useAppStore((s) => s.toggleFavoritePro);

  const featuredPros = useMemo(
    () => professionals.filter((p) => p.isFeatured),
    [professionals]
  );

  const recentlyViewedPros = useMemo(
    () =>
      recentlyViewedProIds
        .map((id) => professionals.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [professionals, recentlyViewedProIds]
  );

  const recommendedServices = useMemo(
    () => services.filter((s) => s.active && s.isRecommended).slice(0, 4),
    [services]
  );

  const trendingCategories = useMemo(
    () => categories.filter((c) => c.trending),
    [categories]
  );

  const locationDisplay =
    selectedLocation === 'New York, NY' ? 'New York, USA' : selectedLocation;

  return (
    <View style={styles.screen}>
      {/* Clean White Top Bar */}
      <View
        style={[
          styles.topBar,
          { paddingTop: Math.max(insets.top + 6, Spacing.base) },
        ]}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>
              Good morning, {customerProfile.name.split(' ')[0]}
            </Text>
            <Pressable
              onPress={() => setLocationModalVisible(true)}
              style={({ pressed }) => [
                styles.locationTrigger,
                pressed && styles.pressed,
              ]}>
              <MapPin size={13} color={Colors.blueBright} />
              <Text style={styles.locationText}>{locationDisplay}</Text>
              <ChevronDown size={13} color={Colors.textMuted} />
            </Pressable>
          </View>
          <View style={styles.headerRight}>
            <Pressable
              onPress={() => router.push('/favorites')}
              style={styles.iconCircle}>
              <Heart size={18} color={Colors.navy} />
            </Pressable>
            <Pressable onPress={() => router.push('/(customer)/profile')}>
              <Image
                source={getImageSource(customerProfile.avatarKey)}
                style={styles.headerAvatar}
              />
            </Pressable>
          </View>
        </View>

        {/* Unified Search Pill */}
        <Pressable
          onPress={() => router.push('/(customer)/explore')}
          style={({ pressed }) => [styles.searchBar, pressed && styles.pressed]}>
          <Search size={17} color={Colors.textMuted} />
          <Text style={styles.searchText}>
            Search CPAs, architects, IT security, services...
          </Text>
        </Pressable>

        {/* Sleek Horizontal Category Rail */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRail}>
          {categories.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() =>
                router.push({
                  pathname: '/(customer)/explore',
                  params: { categoryId: cat.id },
                })
              }
              style={({ pressed }) => [styles.catRailItem, pressed && styles.pressed]}>
              <View style={styles.catIconCircle}>
                <CategoryIcon name={cat.iconName} size={18} color={Colors.navy} />
              </View>
              <Text style={styles.catRailLabel} numberOfLines={1}>
                {cat.shortName}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Featured Professionals */}
        <View style={styles.section}>
          <SectionHeader
            title="Featured Specialists"
            subtitle="Vetted top-rated US advisors & firms"
            actionLabel="Explore all"
            onPressAction={() => router.push('/(customer)/explore')}
          />
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={featuredPros}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ProfessionalCard
                professional={item}
                variant="compact"
                isFavorite={favoriteProIds.includes(item.id)}
                onPress={() => router.push(`/pro/${item.id}`)}
                onToggleFavorite={() => toggleFavoritePro(item.id)}
              />
            )}
          />
        </View>

        {/* Midnight Navy Business Hub Bento */}
        <View style={styles.section}>
          <View style={[styles.hubCard, Shadows.elevated]}>
            <View style={styles.hubCardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.hubOverline}>BUSINESS HUB</Text>
                <Text style={styles.hubTitle}>
                  Beyond services: talent, M&A, gear & peers.
                </Text>
              </View>
              <Pressable
                onPress={() => router.push('/hub')}
                style={styles.hubOpenBtn}>
                <ArrowUpRight size={18} color={Colors.navy} />
              </Pressable>
            </View>

            <View style={styles.hubBentoGrid}>
              {[
                { label: 'Jobs', meta: '10 roles', tab: 'jobs', icon: Briefcase },
                { label: 'Businesses', meta: '8 for sale', tab: 'businesses', icon: Building2 },
                { label: 'Education', meta: '8 courses', tab: 'education', icon: GraduationCap },
                { label: 'Equipment', meta: '12 listings', tab: 'equipment', icon: Package },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <Pressable
                    key={b.tab}
                    onPress={() =>
                      router.push({ pathname: '/hub', params: { tab: b.tab } })
                    }
                    style={({ pressed }) => [
                      styles.bentoTile,
                      pressed && styles.pressed,
                    ]}>
                    <Icon size={16} color="#93C5FD" />
                    <Text style={styles.bentoLabel}>{b.label}</Text>
                    <Text style={styles.bentoMeta}>{b.meta}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/hub',
                  params: { tab: 'communities' },
                })
              }
              style={({ pressed }) => [
                styles.communityStrip,
                pressed && styles.pressed,
              ]}>
              <View style={styles.communityLeft}>
                <Users size={15} color="#93C5FD" />
                <Text style={styles.communityText}>
                  6 Industry Communities · 13,500+ US professionals
                </Text>
              </View>
              <ChevronRight size={15} color={Colors.textOnDarkMuted} />
            </Pressable>
          </View>
        </View>

        {/* Recommended Services (Unified Hairline List Card) */}
        <View style={styles.section}>
          <SectionHeader
            title="Fixed-Scope Services"
            subtitle="Transparent pricing, instant scheduling"
            actionLabel="View all"
            onPressAction={() => router.push('/(customer)/explore')}
          />
          <Card padded={false} style={styles.groupedCard}>
            {recommendedServices.map((srv, idx) => {
              const provider = professionals.find((p) => p.id === srv.providerId);
              return (
                <Pressable
                  key={srv.id}
                  onPress={() =>
                    router.push({
                      pathname: '/booking/[proId]',
                      params: { proId: srv.providerId, serviceId: srv.id },
                    })
                  }
                  style={({ pressed }) => [
                    styles.serviceRow,
                    idx < recommendedServices.length - 1 && styles.rowHairline,
                    pressed && styles.rowPressed,
                  ]}>
                  <Image
                    source={getImageSource(srv.imageKey)}
                    style={styles.serviceThumb}
                  />
                  <View style={styles.serviceMid}>
                    <Text style={styles.serviceCat}>{srv.categoryName}</Text>
                    <Text style={styles.serviceTitle} numberOfLines={1}>
                      {srv.title}
                    </Text>
                    <View style={styles.serviceSubRow}>
                      <Text style={styles.serviceProvider} numberOfLines={1}>
                        {provider?.name}
                      </Text>
                      <Text style={styles.dotSep}>·</Text>
                      <Clock size={11} color={Colors.textMuted} />
                      <Text style={styles.serviceDur}>
                        {formatDuration(srv.durationMinutes)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.serviceRight}>
                    <Text style={styles.servicePrice}>
                      {formatCurrency(srv.price)}
                    </Text>
                    <Text style={styles.bookMicro}>Book</Text>
                  </View>
                </Pressable>
              );
            })}
          </Card>
        </View>

        {/* Trending Categories */}
        <View style={styles.section}>
          <SectionHeader
            title="High-Demand Industries"
            subtitle="Most booked categories this quarter"
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {trendingCategories.map((cat) => (
              <Card
                key={cat.id}
                onPress={() =>
                  router.push({
                    pathname: '/(customer)/explore',
                    params: { categoryId: cat.id },
                  })
                }
                style={styles.trendingCard}>
                <View style={styles.trendingHead}>
                  <CategoryIcon name={cat.iconName} size={18} color={Colors.blueBright} />
                  <Text style={styles.trendingCount}>{cat.providerCount} pros</Text>
                </View>
                <Text style={styles.trendingName}>{cat.name}</Text>
                <Text style={styles.trendingDesc} numberOfLines={2}>
                  {cat.description}
                </Text>
              </Card>
            ))}
          </ScrollView>
        </View>

        {/* Recently Viewed */}
        {recentlyViewedPros.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader title="Recently Viewed" />
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={recentlyViewedPros}
              keyExtractor={(item) => `recent-${item.id}`}
              renderItem={({ item }) => (
                <ProfessionalCard
                  professional={item}
                  variant="compact"
                  isFavorite={favoriteProIds.includes(item.id)}
                  onPress={() => router.push(`/pro/${item.id}`)}
                  onToggleFavorite={() => toggleFavoritePro(item.id)}
                />
              )}
            />
          </View>
        ) : null}
      </ScrollView>

      {/* US City Selector Modal */}
      <Modal
        visible={locationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLocationModalVisible(false)}>
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setLocationModalVisible(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <Text style={styles.modalTitle}>Select US Market</Text>
            <Text style={styles.modalSubtitle}>
              Filter specialists by metropolitan hub
            </Text>
            <View style={styles.modalList}>
              {US_LOCATIONS.map((loc) => {
                const active = selectedLocation === loc;
                return (
                  <Pressable
                    key={loc}
                    onPress={() => {
                      setSelectedLocation(loc);
                      setLocationModalVisible(false);
                    }}
                    style={[styles.modalOption, active && styles.modalOptionActive]}>
                    <View style={styles.modalOptionLeft}>
                      <MapPin
                        size={15}
                        color={active ? Colors.blueBright : Colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.modalOptionText,
                          active && styles.modalOptionTextActive,
                        ]}>
                        {loc === 'New York, NY' ? 'New York, USA (NY Metro)' : loc}
                      </Text>
                    </View>
                    {active ? <Check size={17} color={Colors.blueBright} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    color: Colors.text,
    letterSpacing: -0.4,
  },
  locationTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
    alignSelf: 'flex-start',
  },
  locationText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 44,
    marginBottom: Spacing.md,
  },
  searchText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.textMuted,
  },
  catRail: {
    paddingBottom: Spacing.md,
    gap: Spacing.base,
  },
  catRailItem: {
    alignItems: 'center',
    width: 62,
  },
  catIconCircle: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  catRailLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  section: {},
  hubCard: {
    backgroundColor: Colors.navy,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.base,
  },
  hubCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  hubOverline: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: '#93C5FD',
    letterSpacing: 1,
    marginBottom: 4,
  },
  hubTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    lineHeight: 24,
    color: Colors.textOnDark,
    letterSpacing: -0.3,
  },
  hubOpenBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubBentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.sm,
  },
  bentoTile: {
    width: '48.5%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 3,
  },
  bentoLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.textOnDark,
    marginTop: 4,
  },
  bentoMeta: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textOnDarkMuted,
  },
  communityStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
  },
  communityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  communityText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textOnDark,
  },
  groupedCard: {
    overflow: 'hidden',
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  rowHairline: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowPressed: {
    backgroundColor: Colors.surfaceSubtle,
  },
  serviceThumb: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSubtle,
  },
  serviceMid: {
    flex: 1,
    gap: 2,
  },
  serviceCat: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: Colors.blueBright,
  },
  serviceTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.text,
  },
  serviceSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  serviceProvider: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textMuted,
    flexShrink: 1,
  },
  dotSep: {
    color: Colors.textLight,
    fontSize: 12,
  },
  serviceDur: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
  },
  serviceRight: {
    alignItems: 'flex-end',
  },
  servicePrice: {
    fontFamily: FontFamily.extrabold,
    fontSize: 15,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  bookMicro: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: Colors.blueBright,
    marginTop: 2,
  },
  trendingCard: {
    width: 210,
    marginRight: Spacing.md,
    gap: 6,
  },
  trendingHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  trendingCount: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  trendingName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: Colors.text,
  },
  trendingDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  pressed: {
    opacity: 0.84,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 25, 47, 0.45)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: Colors.text,
  },
  modalSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
    marginBottom: Spacing.base,
  },
  modalList: {
    gap: Spacing.xs,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: Radius.md,
  },
  modalOptionActive: {
    backgroundColor: Colors.blueSoft,
  },
  modalOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  modalOptionText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.text,
  },
  modalOptionTextActive: {
    fontFamily: FontFamily.bold,
    color: Colors.navy,
  },
});
