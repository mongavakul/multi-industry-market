import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BusinessesTab } from '@/components/hub/BusinessesTab';
import { CommunitiesTab } from '@/components/hub/CommunitiesTab';
import { EducationTab } from '@/components/hub/EducationTab';
import { EquipmentTab } from '@/components/hub/EquipmentTab';
import { JobsTab } from '@/components/hub/JobsTab';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Colors, FontFamily, Spacing } from '@/theme';

export type HubTabKey =
  | 'jobs'
  | 'businesses'
  | 'education'
  | 'equipment'
  | 'communities';

const HUB_TABS: { key: HubTabKey; label: string }[] = [
  { key: 'jobs', label: 'Jobs' },
  { key: 'businesses', label: 'Book of Business' },
  { key: 'education', label: 'Education' },
  { key: 'equipment', label: 'Equipment' },
  { key: 'communities', label: 'Communities' },
];

function parseHubTab(tab?: string): HubTabKey {
  if (
    tab === 'jobs' ||
    tab === 'businesses' ||
    tab === 'education' ||
    tab === 'equipment' ||
    tab === 'communities'
  ) {
    return tab;
  }
  return 'jobs';
}

export default function BusinessHubScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tabOverride, setTabOverride] = useState<{
    param?: string;
    value: HubTabKey;
  }>({
    param: params.tab,
    value: parseHubTab(params.tab),
  });
  const activeTab =
    tabOverride.param === params.tab
      ? tabOverride.value
      : parseHubTab(params.tab);
  const setActiveTab = (value: HubTabKey) =>
    setTabOverride({ param: params.tab, value });

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Business Hub"
        subtitle="Talent, M&A listings, courses, equipment & peers"
        showBack
      />

      <View style={styles.tabBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScroll}>
          {HUB_TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setActiveTab(t.key)}
                style={[styles.tabItem, active && styles.tabItemActive]}>
                <Text
                  style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.content}>
        {activeTab === 'jobs' ? <JobsTab /> : null}
        {activeTab === 'businesses' ? <BusinessesTab /> : null}
        {activeTab === 'education' ? <EducationTab /> : null}
        {activeTab === 'equipment' ? <EquipmentTab /> : null}
        {activeTab === 'communities' ? <CommunitiesTab /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabBarWrap: {
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  tabScroll: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.lg,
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
  content: {
    flex: 1,
  },
});
