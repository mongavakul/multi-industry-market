import React, { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MessageSquare } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Spacing } from '@/theme';
import { getImageSource } from '@/utils/images';

export default function CustomerMessagesScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const conversations = useAppStore((s) => s.conversations);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations
      .filter((c) => c.roleContext === 'customer' || c.roleContext === 'both')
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
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(insets.top + 6, Spacing.base) },
        ]}>
        <Text style={styles.title}>Messages</Text>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search conversations..."
          style={styles.search}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/chat/${item.id}`)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <View style={styles.avatarWrap}>
              <Image
                source={getImageSource(item.participantAvatarKey)}
                style={styles.avatar}
              />
              {item.unreadCount > 0 ? <View style={styles.onlineDot} /> : null}
            </View>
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
          <View style={styles.emptyPad}>
            <EmptyState
              icon={<MessageSquare size={24} color={Colors.blueBright} />}
              title="No conversations yet"
              description="Open any specialist profile and tap Message to start a direct thread."
              actionLabel="Browse Marketplace"
              onAction={() => router.push('/(customer)/explore')}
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
    paddingBottom: Spacing.md,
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
  },
  listContent: {
    paddingBottom: Spacing.xxl,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginLeft: 78,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: 14,
    backgroundColor: Colors.surface,
  },
  pressed: {
    backgroundColor: Colors.surfaceSubtle,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: Radius.full,
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    borderRadius: Radius.full,
    backgroundColor: Colors.blueBright,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: Colors.text,
    flex: 1,
    paddingRight: Spacing.sm,
  },
  time: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
  },
  roleLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.blueBright,
  },
  bottomLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginTop: 2,
  },
  preview: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  previewUnread: {
    fontFamily: FontFamily.semibold,
    color: Colors.text,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: Radius.full,
    backgroundColor: Colors.blueBright,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: Colors.textOnDark,
  },
  emptyPad: {
    padding: Spacing.base,
  },
});
