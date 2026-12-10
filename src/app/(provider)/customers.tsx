import React, { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Bell, ChevronRight, Users } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, BadgeVariant } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Spacing } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { getImageSource } from '@/utils/images';

type Segment = 'All' | 'VIP' | 'Active' | 'Lead';

const STATUS_BADGE: Record<'VIP' | 'Active' | 'Lead', BadgeVariant> = {
  VIP: 'purple',
  Active: 'success',
  Lead: 'warning',
};

export default function ProviderCustomersCRMScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState<Segment>('All');

  const customers = useAppStore((s) => s.customers);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (segment !== 'All' && c.status !== segment) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
      );
    });
  }, [customers, query, segment]);

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(insets.top + 6, Spacing.base) },
        ]}>
        <Text style={styles.title}>Clients</Text>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search client name, firm, city..."
          style={styles.search}
        />

        <View style={styles.segments}>
          {(['All', 'VIP', 'Active', 'Lead'] as const).map((seg) => {
            const active = segment === seg;
            return (
              <Pressable
                key={seg}
                onPress={() => setSegment(seg)}
                style={[styles.segItem, active && styles.segItemActive]}>
                <Text style={[styles.segText, active && styles.segTextActive]}>
                  {seg}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => {
          const openReminders = item.reminders.filter((r) => !r.completed).length;
          return (
            <Pressable
              onPress={() => router.push(`/customer/${item.id}`)}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
              <Image
                source={getImageSource(item.avatarKey)}
                style={styles.avatar}
              />
              <View style={styles.info}>
                <View style={styles.nameLine}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Badge
                    label={item.status}
                    variant={STATUS_BADGE[item.status]}
                  />
                </View>
                <Text style={styles.company}>
                  {item.company} · {item.location.split(',')[0]}
                </Text>
                <View style={styles.bottomMeta}>
                  <Text style={styles.spendText}>
                    {formatCurrency(item.totalSpent)} · {item.totalBookings} sessions
                  </Text>
                  {openReminders > 0 ? (
                    <View style={styles.reminderInline}>
                      <Bell size={11} color={Colors.warning} />
                      <Text style={styles.reminderText}>{openReminders} due</Text>
                    </View>
                  ) : null}
                </View>
              </View>
              <ChevronRight size={17} color={Colors.textLight} />
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyPad}>
            <EmptyState
              icon={<Users size={24} color={Colors.blueBright} />}
              title="No matching clients"
              description="Clear your search or segment filter to view all accounts."
              actionLabel="Show All Clients"
              onAction={() => {
                setQuery('');
                setSegment('All');
              }}
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  title: {
    fontFamily: FontFamily.extrabold,
    fontSize: 22,
    color: Colors.text,
    letterSpacing: -0.4,
  },
  search: {
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  segments: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  segItem: {
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  segItemActive: {
    borderBottomColor: Colors.navy,
  },
  segText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.textMuted,
  },
  segTextActive: {
    color: Colors.navy,
  },
  listContent: {
    paddingBottom: Spacing.xxl,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginLeft: 76,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: 14,
    backgroundColor: Colors.surface,
  },
  rowPressed: {
    backgroundColor: Colors.surfaceSubtle,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: Colors.text,
  },
  company: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  bottomMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  spendText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  reminderInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reminderText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: Colors.warning,
  },
  emptyPad: {
    padding: Spacing.base,
  },
});
