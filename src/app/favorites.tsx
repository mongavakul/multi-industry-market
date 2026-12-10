import React, { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Heart, MapPin } from 'lucide-react-native';
import { ProfessionalCard } from '@/components/marketplace/ProfessionalCard';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Spacing } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { getImageSource } from '@/utils/images';

export default function FavoritesScreen() {
  const [tab, setTab] = useState<'pros' | 'equipment'>('pros');

  const professionals = useAppStore((s) => s.professionals);
  const equipment = useAppStore((s) => s.equipment);
  const favoriteProIds = useAppStore((s) => s.favoriteProIds);
  const favoriteEquipmentIds = useAppStore((s) => s.favoriteEquipmentIds);
  const toggleFavoritePro = useAppStore((s) => s.toggleFavoritePro);
  const toggleFavoriteEquipment = useAppStore((s) => s.toggleFavoriteEquipment);

  const savedPros = useMemo(
    () => professionals.filter((p) => favoriteProIds.includes(p.id)),
    [professionals, favoriteProIds]
  );

  const savedEquipment = useMemo(
    () => equipment.filter((e) => favoriteEquipmentIds.includes(e.id)),
    [equipment, favoriteEquipmentIds]
  );

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Saved"
        subtitle="Bookmarked specialists & equipment"
        showBack
      />

      <View style={styles.tabBar}>
        <Pressable
          onPress={() => setTab('pros')}
          style={[styles.tabItem, tab === 'pros' && styles.tabItemActive]}>
          <Text style={[styles.tabText, tab === 'pros' && styles.tabTextActive]}>
            Professionals ({savedPros.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('equipment')}
          style={[styles.tabItem, tab === 'equipment' && styles.tabItemActive]}>
          <Text
            style={[
              styles.tabText,
              tab === 'equipment' && styles.tabTextActive,
            ]}>
            Equipment ({savedEquipment.length})
          </Text>
        </Pressable>
      </View>

      {tab === 'pros' ? (
        <FlatList
          data={savedPros}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ProfessionalCard
              professional={item}
              isFavorite={true}
              onPress={() => router.push(`/pro/${item.id}`)}
              onToggleFavorite={() => toggleFavoritePro(item.id)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<Heart size={24} color={Colors.blueBright} />}
              title="No saved specialists"
              description="Tap the heart icon on any specialist profile to save them here."
              actionLabel="Explore Marketplace"
              onAction={() => router.push('/(customer)/explore')}
            />
          }
        />
      ) : (
        <FlatList
          data={savedEquipment}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Card style={styles.eqCard}>
              <Image
                source={getImageSource(item.imageKey)}
                style={styles.eqImage}
              />
              <View style={styles.eqBody}>
                <View style={styles.eqTop}>
                  <Badge label={item.condition} variant="primary" />
                  <Pressable
                    onPress={() => toggleFavoriteEquipment(item.id)}
                    hitSlop={10}>
                    <Heart size={18} color={Colors.danger} fill={Colors.danger} />
                  </Pressable>
                </View>
                <Text style={styles.eqTitle}>{item.title}</Text>
                <View style={styles.locRow}>
                  <MapPin size={12} color={Colors.textMuted} />
                  <Text style={styles.locText}>
                    {item.sellerCompany} · {item.location}
                  </Text>
                </View>
                <Text style={styles.eqPrice}>{formatCurrency(item.price)}</Text>
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<Heart size={24} color={Colors.blueBright} />}
              title="No saved equipment"
              description="Save commercial gear in the Business Hub to compare listings."
              actionLabel="Open Business Hub"
              onAction={() =>
                router.push({ pathname: '/hub', params: { tab: 'equipment' } })
              }
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    gap: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  tabItem: {
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: Colors.navy,
  },
  tabText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.textMuted,
  },
  tabTextActive: {
    color: Colors.navy,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  eqCard: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  eqImage: {
    width: 86,
    height: 86,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSubtle,
  },
  eqBody: {
    flex: 1,
    gap: 4,
  },
  eqTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eqTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.text,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textMuted,
  },
  eqPrice: {
    fontFamily: FontFamily.extrabold,
    fontSize: 15,
    color: Colors.navy,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
});
