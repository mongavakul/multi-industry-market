import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  ArrowLeftRight,
  Bell,
  Building2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react-native';
import { DemoIndicator } from '@/components/marketplace/DemoBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing, Typography } from '@/theme';

export default function SettingsAndAboutScreen() {
  const role = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);
  const clearRole = useAppStore((s) => s.clearRole);
  const selectedLocation = useAppStore((s) => s.selectedLocation);
  const resetDemoData = useAppStore((s) => s.resetDemoData);

  const [inAppAlerts, setInAppAlerts] = useState(true);
  const [digestEmails, setDigestEmails] = useState(true);

  const handleSwitchRole = (target: 'customer' | 'provider') => {
    setRole(target);
    router.replace(target === 'customer' ? '/(customer)' : '/(provider)');
  };

  const handleResetDemo = () => {
    Alert.alert(
      'Reset Demo Data',
      'Restore all services, bookings, CRM notes, and messages back to initial sample US data?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetDemoData();
            Alert.alert('Demo Reset', 'All local prototype data has been restored.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Settings & About"
        subtitle="Workspace preferences & demo controls"
        showBack
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <DemoIndicator />

        {/* Active Demo Role */}
        <Card style={styles.card}>
          <View style={styles.rowHeader}>
            <ArrowLeftRight size={18} color={Colors.navy} />
            <Text style={styles.cardTitle}>Demo Role Switcher</Text>
          </View>
          <Text style={styles.cardSub}>
            Current active role:{' '}
            <Text style={{ fontWeight: '700', color: Colors.navy }}>
              {role === 'provider' ? 'Service Provider' : 'Customer / Consumer'}
            </Text>
          </Text>
          <View style={styles.roleButtons}>
            <Button
              title="Customer Mode"
              size="sm"
              variant={role === 'customer' ? 'navy' : 'outline'}
              onPress={() => handleSwitchRole('customer')}
              style={{ flex: 1 }}
            />
            <Button
              title="Provider Mode"
              size="sm"
              variant={role === 'provider' ? 'navy' : 'outline'}
              onPress={() => handleSwitchRole('provider')}
              style={{ flex: 1 }}
            />
          </View>
          <Button
            title="Open Role Selection Welcome Screen"
            size="sm"
            variant="subtle"
            onPress={() => {
              clearRole();
              router.replace('/');
            }}
          />
        </Card>

        {/* Simulated Preferences */}
        <Card style={styles.card}>
          <View style={styles.rowHeader}>
            <Bell size={18} color={Colors.navy} />
            <Text style={styles.cardTitle}>Preferences (Simulated)</Text>
          </View>

          <View style={styles.prefRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.prefTitle}>Booking & Chat Alerts</Text>
              <Text style={styles.prefSub}>
                Simulated in-app badge notifications
              </Text>
            </View>
            <Switch
              value={inAppAlerts}
              onValueChange={setInAppAlerts}
              trackColor={{ false: Colors.surfaceMuted, true: Colors.blueBorder }}
              thumbColor={inAppAlerts ? Colors.blue : Colors.textMuted}
            />
          </View>

          <View style={[styles.prefRow, styles.prefBorder]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.prefTitle}>Weekly Market Digest</Text>
              <Text style={styles.prefSub}>
                Sample US market updates ({selectedLocation})
              </Text>
            </View>
            <Switch
              value={digestEmails}
              onValueChange={setDigestEmails}
              trackColor={{ false: Colors.surfaceMuted, true: Colors.blueBorder }}
              thumbColor={digestEmails ? Colors.blue : Colors.textMuted}
            />
          </View>
        </Card>

        {/* About Prototype */}
        <Card style={styles.card}>
          <View style={styles.rowHeader}>
            <Building2 size={18} color={Colors.navy} />
            <Text style={styles.cardTitle}>About Meridian Pro</Text>
          </View>
          <View style={styles.aboutRow}>
            <Badge label="DEMO DATA" variant="primary" />
            <Badge label="v1.0.0 Prototype" variant="neutral" />
          </View>
          <Text style={styles.cardSub}>
            Meridian Pro is an interactive frontend prototype demonstrating a
            US-based multi-industry marketplace, provider CRM, and commercial
            Business Hub (Jobs, Books of Business, Education, Equipment, and
            Industry Communities).
          </Text>
          <View style={styles.securityNote}>
            <ShieldCheck size={15} color={Colors.success} />
            <Text style={styles.securityText}>
              100% Static Mock Data · Local Persistence Only
            </Text>
          </View>
        </Card>

        {/* Reset Demo Data */}
        <Button
          title="Reset All Demo Data"
          variant="outline"
          icon={<RotateCcw size={16} color={Colors.danger} />}
          textStyle={{ color: Colors.danger }}
          onPress={handleResetDemo}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.base,
    gap: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  card: {
    gap: Spacing.sm,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardTitle: {
    ...Typography.h3,
  },
  cardSub: {
    ...Typography.body,
    fontSize: 13,
  },
  roleButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: 6,
  },
  prefBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.md,
  },
  prefTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  prefSub: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  aboutRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.successSoft,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginTop: 4,
  },
  securityText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.success,
  },
});
