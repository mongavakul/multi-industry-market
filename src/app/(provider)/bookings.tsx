import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CalendarX2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookingCard } from '@/components/marketplace/BookingCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Spacing } from '@/theme';
import { BookingStatus } from '@/types';

type ProviderBookingTab = 'upcoming' | BookingStatus;

export default function ProviderBookingsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<ProviderBookingTab>('upcoming');

  const bookings = useAppStore((s) => s.bookings);
  const updateBookingStatus = useAppStore((s) => s.updateBookingStatus);

  const filtered = useMemo(() => {
    if (activeTab === 'upcoming') {
      return bookings.filter(
        (b) => b.status === 'pending' || b.status === 'confirmed'
      );
    }
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  const counts = useMemo(
    () => ({
      upcoming: bookings.filter(
        (b) => b.status === 'pending' || b.status === 'confirmed'
      ).length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      completed: bookings.filter((b) => b.status === 'completed').length,
      cancelled: bookings.filter((b) => b.status === 'cancelled').length,
    }),
    [bookings]
  );

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(insets.top + 6, Spacing.base) },
        ]}>
        <Text style={styles.title}>Schedule & Bookings</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}>
          {(
            [
              { key: 'upcoming', label: `Upcoming (${counts.upcoming})` },
              { key: 'pending', label: `Pending (${counts.pending})` },
              { key: 'confirmed', label: `Confirmed (${counts.confirmed})` },
              { key: 'completed', label: `Completed (${counts.completed})` },
              { key: 'cancelled', label: `Cancelled (${counts.cancelled})` },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tabItem, active && styles.tabItemActive]}>
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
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
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            perspective="provider"
            onUpdateStatus={(status) => updateBookingStatus(item.id, status)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<CalendarX2 size={24} color={Colors.blueBright} />}
            title="No appointments in this stage"
            description="Appointments transition across Pending, Confirmed, Completed, and Cancelled as you update status."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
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
    marginBottom: Spacing.md,
  },
  tabsScroll: {
    gap: Spacing.lg,
  },
  tabItem: {
    paddingBottom: 11,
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
});
