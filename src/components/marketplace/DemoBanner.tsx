import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Info } from 'lucide-react-native';
import { Colors, Radius, Spacing } from '@/theme';

export function DemoIndicator({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <View style={styles.pill}>
        <Info size={12} color={Colors.blue} />
        <Text style={styles.pillText}>DEMO DATA · STATIC PROTOTYPE</Text>
      </View>
    );
  }

  return (
    <View style={styles.box}>
      <Info size={16} color={Colors.blue} />
      <View style={styles.boxTextWrap}>
        <Text style={styles.boxTitle}>DEMO DATA MODE</Text>
        <Text style={styles.boxBody}>
          This prototype runs 100% locally with static sample US marketplace data. No
          real payments, authentication, or external servers are connected.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.blueSoft,
    borderColor: Colors.blueBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  pillText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.blue,
    letterSpacing: 0.5,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.blueSoft,
    borderColor: Colors.blueBorder,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  boxTextWrap: {
    flex: 1,
  },
  boxTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.navy,
    letterSpacing: 0.3,
  },
  boxBody: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginTop: 2,
  },
});
