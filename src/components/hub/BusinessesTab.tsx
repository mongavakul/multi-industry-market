import React, { useMemo, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { Building2, CheckCircle2, MapPin } from 'lucide-react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { getImageSource } from '@/utils/images';

export function BusinessesTab() {
  const businesses = useAppStore((s) => s.businesses);
  const requestedBusinessIds = useAppStore((s) => s.requestedBusinessIds);
  const requestBusinessInfo = useAppStore((s) => s.requestBusinessInfo);

  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return businesses;
    return businesses.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.industry.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q)
    );
  }, [businesses, query]);

  return (
    <View style={styles.flex}>
      <View style={styles.searchWrap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search businesses for sale, industry, city..."
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const requested = requestedBusinessIds.includes(item.id);
          return (
            <Card style={styles.card}>
              <Image
                source={getImageSource(item.imageKey)}
                style={styles.bannerImg}
              />
              <View style={styles.topRow}>
                <Badge label={item.industry} variant="primary" />
                <Text style={styles.estText}>
                  Est. {item.yearsEstablished} yrs
                </Text>
              </View>
              <Text style={styles.title}>{item.title}</Text>
              <View style={styles.locRow}>
                <MapPin size={13} color={Colors.textMuted} />
                <Text style={styles.locText}>{item.location}</Text>
              </View>
              <Text style={styles.desc}>{item.description}</Text>

              {/* Financials Strip */}
              <View style={styles.financials}>
                <View style={styles.finBox}>
                  <Text style={styles.finLbl}>Asking Price</Text>
                  <Text style={styles.finVal}>
                    {formatCurrency(item.askingPrice)}
                  </Text>
                </View>
                <View style={styles.finDivider} />
                <View style={styles.finBox}>
                  <Text style={styles.finLbl}>Revenue</Text>
                  <Text style={styles.finVal}>
                    {formatCurrency(item.annualRevenue)}
                  </Text>
                </View>
                <View style={styles.finDivider} />
                <View style={styles.finBox}>
                  <Text style={styles.finLbl}>Cash Flow</Text>
                  <Text style={[styles.finVal, { color: Colors.success }]}>
                    {formatCurrency(item.cashFlow)}
                  </Text>
                </View>
              </View>

              <View style={styles.highlightsWrap}>
                {item.highlights.map((h) => (
                  <View key={h} style={styles.highlightChip}>
                    <Text style={styles.highlightText}>{h}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.sellerRow}>
                <Image
                  source={getImageSource(item.sellerAvatarKey)}
                  style={styles.sellerAvatar}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.sellerName}>{item.sellerName}</Text>
                  <Text style={styles.sellerTitle}>{item.sellerTitle}</Text>
                </View>
                {requested ? (
                  <Badge
                    label="CIM Requested"
                    variant="success"
                    icon={<CheckCircle2 size={12} color={Colors.success} />}
                  />
                ) : (
                  <Button
                    title="Request Info"
                    size="sm"
                    variant="navy"
                    onPress={() => requestBusinessInfo(item.id)}
                  />
                )}
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={<Building2 size={24} color={Colors.blue} />}
            title="No matching businesses"
            description="Try searching another US city or industry vertical."
            actionLabel="Show All Listings"
            onAction={() => setQuery('')}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  searchWrap: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
  },
  listContent: {
    padding: Spacing.base,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  card: {
    gap: Spacing.sm,
  },
  bannerImg: {
    width: '100%',
    height: 150,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSubtle,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  estText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  title: {
    ...Typography.h3,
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
  desc: {
    ...Typography.body,
    fontSize: 13,
  },
  financials: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    marginTop: 4,
  },
  finBox: {
    flex: 1,
    alignItems: 'center',
  },
  finLbl: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  finVal: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.navy,
    marginTop: 2,
  },
  finDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  highlightsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  highlightChip: {
    backgroundColor: Colors.blueSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  highlightText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.navy,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  sellerAvatar: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
  },
  sellerName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  sellerTitle: {
    fontSize: 11,
    color: Colors.textMuted,
  },
});
