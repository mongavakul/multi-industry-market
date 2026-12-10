import React, { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MessageSquare } from 'lucide-react-native';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SearchBar } from '@/components/ui/SearchBar';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { getImageSource } from '@/utils/images';

export default function ProviderMessagesScreen() {
  const [query, setQuery] = useState('');
  const conversations = useAppStore((s) => s.conversations);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations
      .filter((c) => c.roleContext === 'provider' || c.roleContext === 'both')
      .filter((c) => {
        if (!q) return true;
        return (
          c.participantName.toLowerCase().includes(q) ||
          c.participantRoleLabel.toLowerCase().includes(q) ||
          c.lastMessage.toLowerCase().includes(q)
        );
      });
  }, [conversations, query]);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Client Messages"
        subtitle="Provider inbox · active client threads"
        showBack
      />

      <View style={styles.searchWrap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search client conversations..."
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/chat/${item.id}`)}
            style={({ pressed }) => [styles.rowCard, pressed && styles.pressed]}>
            <Image
              source={getImageSource(item.participantAvatarKey)}
              style={styles.avatar}
            />
            <View style={styles.body}>
              <View style={styles.topLine}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.participantName}
                </Text>
                <Text style={styles.time}>{item.lastTimestamp}</Text>
              </View>
              <Text style={styles.roleLabel} numberOfLines={1}>
                {item.participantRoleLabel}
              </Text>
              <View style={styles.bottomLine}>
                <Text
                  style={[
                    styles.preview,
                    item.unreadCount > 0 && styles.previewUnread,
                  ]}
                  numberOfLines={1}>
                  {item.lastMessage}
                </Text>
                {item.unreadCount > 0 ? (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{item.unreadCount}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<MessageSquare size={24} color={Colors.blue} />}
            title="No client messages"
            description="Open any client record in your CRM to initiate a conversation."
            actionLabel="Open CRM"
            onAction={() => router.replace('/(provider)/customers')}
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
  searchWrap: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
  },
  listContent: {
    padding: Spacing.base,
    gap: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  pressed: {
    opacity: 0.9,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: Radius.full,
  },
  body: {
    flex: 1,
  },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    ...Typography.h3,
    fontSize: 15,
    flex: 1,
    paddingRight: Spacing.sm,
  },
  time: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  roleLabel: {
    fontSize: 12,
    color: Colors.blue,
    fontWeight: '500',
    marginTop: 1,
  },
  bottomLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: Spacing.sm,
  },
  preview: {
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  previewUnread: {
    color: Colors.text,
    fontWeight: '600',
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: Radius.full,
    backgroundColor: Colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textOnDark,
  },
});
