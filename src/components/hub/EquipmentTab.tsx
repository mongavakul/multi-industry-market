import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BadgeCheck,
  CheckCircle2,
  Heart,
  MapPin,
  Package,
} from 'lucide-react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { getImageSource } from '@/utils/images';

export function EquipmentTab() {
  const equipment = useAppStore((s) => s.equipment);
  const favoriteEquipmentIds = useAppStore((s) => s.favoriteEquipmentIds);
  const inquiredEquipmentIds = useAppStore((s) => s.inquiredEquipmentIds);
  const toggleFavoriteEquipment = useAppStore((s) => s.toggleFavoriteEquipment);
  const inquireEquipment = useAppStore((s) => s.inquireEquipment);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(equipment.map((e) => e.category)))],
    [equipment]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return equipment.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.sellerCompany.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [equipment, query, selectedCategory]);

  return (
    <View style={styles.flex}>
      <View style={styles.topFilters}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search commercial gear, kits, scanners..."
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isSaved = favoriteEquipmentIds.includes(item.id);
          const inquired = inquiredEquipmentIds.includes(item.id);

          return (
            <Card style={styles.card}>
              <View style={styles.imageWrap}>
                <Image
                  source={getImageSource(item.imageKey)}
                  style={styles.eqImage}
                />
                <Pressable
                  onPress={() => toggleFavoriteEquipment(item.id)}
                  style={styles.saveHeartBtn}
                  hitSlop={8}>
                  <Heart
                    size={18}
                    color={isSaved ? Colors.danger : Colors.navy}
                    fill={isSaved ? Colors.danger : 'transparent'}
                  />
                </Pressable>
              </View>

              <View style={styles.badgesRow}>
                <Badge label={item.category} variant="primary" />
                <Badge label={item.condition} variant="neutral" />
              </View>

              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.desc}>{item.description}</Text>

              <View style={styles.specsRow}>
                {item.specs.map((sp) => (
                  <View key={sp} style={styles.specPill}>
                    <Text style={styles.specText}>{sp}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.sellerLine}>
                <View style={styles.sellerLeft}>
                  <View style={styles.sellerNameRow}>
                    <Text style={styles.sellerCompany}>{item.sellerCompany}</Text>
                    {item.sellerVerified ? (
                      <BadgeCheck size={14} color={Colors.blue} />
                    ) : null}
                  </View>
                  <View style={styles.locRow}>
                    <MapPin size={12} color={Colors.textMuted} />
                    <Text style={styles.locText}>{item.location}</Text>
                  </View>
                </View>
                <Text style={styles.price}>{formatCurrency(item.price)}</Text>
              </View>

              <View style={styles.actionsRow}>
                <Button
                  title={isSaved ? 'Saved' : 'Save Item'}
                  size="sm"
                  variant="outline"
                  onPress={() => toggleFavoriteEquipment(item.id)}
                  style={{ flex: 1 }}
                />
                {inquired ? (
                  <View style={styles.inquiredBadge}>
                    <CheckCircle2 size={14} color={Colors.success} />
                    <Text style={styles.inquiredText}>Seller Contacted</Text>
                  </View>
                ) : (
                  <Button
                    title="Contact Seller"
                    size="sm"
                    variant="navy"
                    onPress={() => inquireEquipment(item.id)}
                    style={{ flex: 1.4 }}
                  />
                )}
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={<Package size={24} color={Colors.blue} />}
            title="No equipment matches"
            description="Reset category or keyword filters to view all 12 listings."
            actionLabel="Reset Filters"
            onAction={() => {
              setQuery('');
              setSelectedCategory('All');
            }}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topFilters: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
  },
  chipsScroll: {
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.navy,
    borderColor: Colors.navy,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.textOnDark,
  },
  listContent: {
    padding: Spacing.base,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  card: {
    gap: Spacing.sm,
  },
  imageWrap: {
    position: 'relative',
  },
  eqImage: {
    width: '100%',
    height: 165,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSubtle,
  },
  saveHeartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 6,
  },
  title: {
    ...Typography.h3,
  },
  desc: {
    ...Typography.body,
    fontSize: 13,
  },
  specsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specPill: {
    backgroundColor: Colors.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  specText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.navy,
  },
  sellerLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  sellerLeft: {
    flex: 1,
    gap: 2,
  },
  sellerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sellerCompany: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  price: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.navy,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 2,
  },
  inquiredBadge: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: Colors.successSoft,
    borderColor: Colors.successBorder,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 8,
  },
  inquiredText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.success,
  },
});
