import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Globe, Lock, MessageSquare, Users } from 'lucide-react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Spacing, Typography } from '@/theme';

export function CommunitiesTab() {
  const communities = useAppStore((s) => s.communities);
  const toggleJoinCommunity = useAppStore((s) => s.toggleJoinCommunity);

  return (
    <FlatList
      data={communities}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <Card
          onPress={() => router.push(`/hub/community/${item.id}`)}
          style={styles.card}>
          <View style={styles.topRow}>
            <Badge label={item.industry} variant="primary" />
            <Badge
              label={item.isPrivate ? 'Private Group' : 'Public Group'}
              variant={item.isPrivate ? 'warning' : 'success'}
              icon={
                item.isPrivate ? (
                  <Lock size={11} color={Colors.warning} />
                ) : (
                  <Globe size={11} color={Colors.success} />
                )
              }
            />
          </View>

          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.desc}>{item.description}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Users size={14} color={Colors.textMuted} />
              <Text style={styles.statText}>
                {item.memberCount.toLocaleString('en-US')} members
              </Text>
            </View>
            <View style={styles.statItem}>
              <MessageSquare size={14} color={Colors.textMuted} />
              <Text style={styles.statText}>{item.posts.length} discussions</Text>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <Button
              title={item.joined ? 'Joined ✓' : 'Join Group'}
              size="sm"
              variant={item.joined ? 'subtle' : 'outline'}
              onPress={() => toggleJoinCommunity(item.id)}
              style={{ flex: 1 }}
            />
            <Button
              title="Open Feed"
              size="sm"
              variant="navy"
              onPress={() => router.push(`/hub/community/${item.id}`)}
              style={{ flex: 1.3 }}
            />
          </View>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: Spacing.base,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  card: {
    gap: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...Typography.h3,
    marginTop: 2,
  },
  desc: {
    ...Typography.body,
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginTop: 2,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
});
