import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowUpDown,
  ChevronRight,
  MapPin,
  SearchX,
  Star,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfessionalCard } from '@/components/marketplace/ProfessionalCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Spacing } from '@/theme';
import { USLocation } from '@/types';

type SortMode = 'relevance' | 'rating' | 'price_asc' | 'price_desc';
type PriceFilter = 'all' | 'under_225' | '225_300' | 'over_300';
type RatingFilter = 0 | 4.8 | 4.9;

const LOCATIONS: USLocation[] = [
  'All Locations',
  'New York, NY',
  'Los Angeles, CA',
  'Chicago, IL',
  'Houston, TX',
  'Miami, FL',
];

export default function ExploreMarketplaceScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ categoryId?: string }>();

  const categories = useAppStore((s) => s.categories);
  const professionals = useAppStore((s) => s.professionals);
  const services = useAppStore((s) => s.services);
  const favoriteProIds = useAppStore((s) => s.favoriteProIds);
  const toggleFavoritePro = useAppStore((s) => s.toggleFavoritePro);

  const [query, setQuery] = useState('');
  const [categoryOverride, setCategoryOverride] = useState<{
    param?: string;
    value: string;
  }>({
    param: params.categoryId,
    value: params.categoryId ?? 'all',
  });
  const selectedCategoryId =
    categoryOverride.param === params.categoryId
      ? categoryOverride.value
      : (params.categoryId ?? 'all');
  const setSelectedCategoryId = (value: string) =>
    setCategoryOverride({ param: params.categoryId, value });

  const [selectedLocation, setSelectedLocation] =
    useState<USLocation>('All Locations');
  const [minRating, setMinRating] = useState<RatingFilter>(0);
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [sortBy, setSortBy] = useState<SortMode>('relevance');
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategoryId !== 'all') count++;
    if (selectedLocation !== 'All Locations') count++;
    if (minRating > 0) count++;
    if (priceFilter !== 'all') count++;
    if (sortBy !== 'relevance') count++;
    return count;
  }, [selectedCategoryId, selectedLocation, minRating, priceFilter, sortBy]);

  const filteredPros = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = professionals.filter((pro) => {
      if (selectedCategoryId !== 'all' && pro.categoryId !== selectedCategoryId) {
        return false;
      }
      if (selectedLocation !== 'All Locations' && pro.location !== selectedLocation) {
        return false;
      }
      if (pro.rating < minRating) {
        return false;
      }
      if (priceFilter === 'under_225' && pro.startingPrice >= 225) return false;
      if (
        priceFilter === '225_300' &&
        (pro.startingPrice < 225 || pro.startingPrice > 300)
      ) {
        return false;
      }
      if (priceFilter === 'over_300' && pro.startingPrice <= 300) return false;

      if (q) {
        const proServices = services
          .filter((s) => s.providerId === pro.id)
          .map((s) => s.title.toLowerCase())
          .join(' ');
        const haystack = [
          pro.name,
          pro.designation,
          pro.company,
          pro.categoryName,
          pro.location,
          pro.skills.join(' '),
          proServices,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') {
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      }
      if (sortBy === 'price_asc') {
        return a.startingPrice - b.startingPrice;
      }
      if (sortBy === 'price_desc') {
        return b.startingPrice - a.startingPrice;
      }
      return (
        (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) ||
        b.reviewCount - a.reviewCount
      );
    });
  }, [
    professionals,
    services,
    query,
    selectedCategoryId,
    selectedLocation,
    minRating,
    priceFilter,
    sortBy,
  ]);

  const resetAllFilters = () => {
    setQuery('');
    setSelectedCategoryId('all');
    setSelectedLocation('All Locations');
    setMinRating(0);
    setPriceFilter('all');
    setSortBy('relevance');
  };

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.topPanel,
          { paddingTop: Math.max(insets.top + 6, Spacing.base) },
        ]}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Marketplace</Text>
          <Pressable
            onPress={() => router.push('/hub')}
            style={({ pressed }) => [styles.hubLinkPill, pressed && styles.pressed]}>
            <Text style={styles.hubLinkText}>Business Hub</Text>
            <ChevronRight size={14} color={Colors.blueBright} />
          </Pressable>
        </View>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search specialists, firms, or skills..."
          onPressFilter={() => setFilterModalVisible(true)}
          filterCount={activeFilterCount}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}>
          <Pressable
            onPress={() => setSelectedCategoryId('all')}
            style={[
              styles.chip,
              selectedCategoryId === 'all' && styles.chipActive,
            ]}>
            <Text
              style={[
                styles.chipText,
                selectedCategoryId === 'all' && styles.chipTextActive,
              ]}>
              All Industries
            </Text>
          </Pressable>
          {categories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategoryId(active ? 'all' : cat.id)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {cat.shortName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.subFilterBar}>
          <Text style={styles.resultCount}>
            {filteredPros.length}{' '}
            {filteredPros.length === 1 ? 'specialist' : 'specialists'}
          </Text>
          <View style={styles.quickPills}>
            <Pressable
              onPress={() => setFilterModalVisible(true)}
              style={styles.miniBtn}>
              <MapPin size={12} color={Colors.navy} />
              <Text style={styles.miniBtnText}>
                {selectedLocation === 'All Locations'
                  ? 'All US Cities'
                  : selectedLocation.split(',')[0]}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setFilterModalVisible(true)}
              style={styles.miniBtn}>
              <ArrowUpDown size={12} color={Colors.navy} />
              <Text style={styles.miniBtnText}>
                {sortBy === 'relevance'
                  ? 'Featured'
                  : sortBy === 'rating'
                    ? 'Top Rated'
                    : sortBy === 'price_asc'
                      ? 'Price ↑'
                      : 'Price ↓'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <FlatList
        data={filteredPros}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ProfessionalCard
            professional={item}
            isFavorite={favoriteProIds.includes(item.id)}
            onPress={() => router.push(`/pro/${item.id}`)}
            onToggleFavorite={() => toggleFavoritePro(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<SearchX size={24} color={Colors.blueBright} />}
            title="No matching specialists"
            description="Adjust your search keywords, location, or price filters."
            actionLabel="Reset Filters"
            onAction={resetAllFilters}
          />
        }
      />

      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(insets.bottom + Spacing.base, Spacing.lg) },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter & Sort</Text>
              <Pressable onPress={() => setFilterModalVisible(false)} hitSlop={8}>
                <X size={21} color={Colors.navy} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.filterGroupLabel}>Sort Results</Text>
              <View style={styles.wrapRow}>
                {(
                  [
                    { key: 'relevance', label: 'Featured' },
                    { key: 'rating', label: 'Highest Rated' },
                    { key: 'price_asc', label: 'Price: Low to High' },
                    { key: 'price_desc', label: 'Price: High to Low' },
                  ] as const
                ).map((opt) => (
                  <Pressable
                    key={opt.key}
                    onPress={() => setSortBy(opt.key)}
                    style={[
                      styles.filterPill,
                      sortBy === opt.key && styles.filterPillActive,
                    ]}>
                    <Text
                      style={[
                        styles.filterPillText,
                        sortBy === opt.key && styles.filterPillTextActive,
                      ]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.filterGroupLabel}>US Location</Text>
              <View style={styles.wrapRow}>
                {LOCATIONS.map((loc) => (
                  <Pressable
                    key={loc}
                    onPress={() => setSelectedLocation(loc)}
                    style={[
                      styles.filterPill,
                      selectedLocation === loc && styles.filterPillActive,
                    ]}>
                    <Text
                      style={[
                        styles.filterPillText,
                        selectedLocation === loc && styles.filterPillTextActive,
                      ]}>
                      {loc}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.filterGroupLabel}>Minimum Rating</Text>
              <View style={styles.wrapRow}>
                {(
                  [
                    { val: 0, label: 'Any' },
                    { val: 4.8, label: '4.8+' },
                    { val: 4.9, label: '4.9+' },
                  ] as const
                ).map((r) => (
                  <Pressable
                    key={String(r.val)}
                    onPress={() => setMinRating(r.val)}
                    style={[
                      styles.filterPill,
                      minRating === r.val && styles.filterPillActive,
                    ]}>
                    <Star
                      size={12}
                      color={minRating === r.val ? Colors.textOnDark : '#F59E0B'}
                      fill={minRating === r.val ? Colors.textOnDark : '#F59E0B'}
                    />
                    <Text
                      style={[
                        styles.filterPillText,
                        minRating === r.val && styles.filterPillTextActive,
                      ]}>
                      {r.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.filterGroupLabel}>Starting Rate</Text>
              <View style={styles.wrapRow}>
                {(
                  [
                    { key: 'all', label: 'Any Rate' },
                    { key: 'under_225', label: 'Under $225' },
                    { key: '225_300', label: '$225 – $300' },
                    { key: 'over_300', label: '$300+' },
                  ] as const
                ).map((p) => (
                  <Pressable
                    key={p.key}
                    onPress={() => setPriceFilter(p.key)}
                    style={[
                      styles.filterPill,
                      priceFilter === p.key && styles.filterPillActive,
                    ]}>
                    <Text
                      style={[
                        styles.filterPillText,
                        priceFilter === p.key && styles.filterPillTextActive,
                      ]}>
                      {p.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Button
                title="Reset"
                variant="outline"
                onPress={resetAllFilters}
                style={{ flex: 1 }}
              />
              <Button
                title={`View ${filteredPros.length} Results`}
                variant="navy"
                onPress={() => setFilterModalVisible(false)}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topPanel: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.extrabold,
    fontSize: 22,
    color: Colors.text,
    letterSpacing: -0.4,
  },
  hubLinkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  hubLinkText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.blueBright,
  },
  chipsScroll: {
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
  },
  chipActive: {
    backgroundColor: Colors.navy,
  },
  chipText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.textOnDark,
  },
  subFilterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  resultCount: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.textMuted,
  },
  quickPills: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  miniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  miniBtnText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.navy,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  pressed: {
    opacity: 0.85,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 25, 47, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
    maxHeight: '82%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: Colors.text,
  },
  filterGroupLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: Colors.navy,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
  },
  filterPillActive: {
    backgroundColor: Colors.navy,
  },
  filterPillText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  filterPillTextActive: {
    color: Colors.textOnDark,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
});
