import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import {
  Globe,
  Heart,
  Lock,
  MessageCircle,
  Plus,
  Send,
  Users,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { getImageSource } from '@/utils/images';

export default function CommunityFeedScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const communities = useAppStore((s) => s.communities);
  const toggleJoinCommunity = useAppStore((s) => s.toggleJoinCommunity);
  const toggleLikePost = useAppStore((s) => s.toggleLikePost);
  const addPostComment = useAppStore((s) => s.addPostComment);
  const createCommunityPost = useAppStore((s) => s.createCommunityPost);

  const community = useMemo(
    () => communities.find((c) => c.id === id),
    [communities, id]
  );

  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');

  if (!community) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title="Community" showBack />
        <View style={styles.missing}>
          <Text style={styles.missingText}>Community not found.</Text>
        </View>
      </View>
    );
  }

  const handleCreatePost = () => {
    if (!postTitle.trim() || !postBody.trim()) return;
    createCommunityPost(community.id, postTitle, postBody);
    setPostTitle('');
    setPostBody('');
    setNewPostOpen(false);
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={community.name}
        subtitle={community.industry}
        showBack
        rightAction={
          <Button
            title="Post"
            size="sm"
            variant="navy"
            icon={<Plus size={14} color={Colors.textOnDark} />}
            onPress={() => setNewPostOpen(true)}
          />
        }
      />

      <FlatList
        data={community.posts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Card style={styles.bannerCard}>
            <View style={styles.bannerTop}>
              <Badge
                label={community.isPrivate ? 'Private Group' : 'Public Group'}
                variant={community.isPrivate ? 'warning' : 'success'}
                icon={
                  community.isPrivate ? (
                    <Lock size={11} color={Colors.warning} />
                  ) : (
                    <Globe size={11} color={Colors.success} />
                  )
                }
              />
              <View style={styles.memberRow}>
                <Users size={13} color={Colors.textMuted} />
                <Text style={styles.memberCount}>
                  {community.memberCount.toLocaleString('en-US')} members
                </Text>
              </View>
            </View>
            <Text style={styles.commDesc}>{community.description}</Text>
            <Button
              title={community.joined ? 'Joined Community ✓' : 'Join Community'}
              size="sm"
              variant={community.joined ? 'subtle' : 'navy'}
              onPress={() => toggleJoinCommunity(community.id)}
            />
          </Card>
        }
        renderItem={({ item }) => {
          const draft = commentDrafts[item.id] ?? '';
          return (
            <Card style={styles.postCard}>
              <View style={styles.authorRow}>
                <Image
                  source={getImageSource(item.authorAvatarKey)}
                  style={styles.avatar}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.authorName}>{item.authorName}</Text>
                  <Text style={styles.authorRole}>
                    {item.authorRole} · {item.timestamp}
                  </Text>
                </View>
              </View>

              <Text style={styles.postTitle}>{item.title}</Text>
              <Text style={styles.postBody}>{item.body}</Text>

              <View style={styles.engageBar}>
                <Pressable
                  onPress={() => toggleLikePost(community.id, item.id)}
                  style={styles.engageBtn}>
                  <Heart
                    size={16}
                    color={item.likedByMe ? Colors.danger : Colors.textMuted}
                    fill={item.likedByMe ? Colors.danger : 'transparent'}
                  />
                  <Text
                    style={[
                      styles.engageText,
                      item.likedByMe && { color: Colors.danger },
                    ]}>
                    {item.likes} Likes
                  </Text>
                </Pressable>
                <View style={styles.engageBtn}>
                  <MessageCircle size={16} color={Colors.textMuted} />
                  <Text style={styles.engageText}>
                    {item.comments.length} Comments
                  </Text>
                </View>
              </View>

              {item.comments.length > 0 ? (
                <View style={styles.commentsBox}>
                  {item.comments.map((cmt) => (
                    <View key={cmt.id} style={styles.commentItem}>
                      <Text style={styles.commentAuthor}>
                        {cmt.authorName}{' '}
                        <Text style={styles.commentTime}>· {cmt.timestamp}</Text>
                      </Text>
                      <Text style={styles.commentText}>{cmt.text}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              <View style={styles.commentInputRow}>
                <TextInput
                  value={draft}
                  onChangeText={(txt) =>
                    setCommentDrafts((prev) => ({ ...prev, [item.id]: txt }))
                  }
                  placeholder="Write a comment..."
                  placeholderTextColor={Colors.textLight}
                  style={styles.commentInput}
                />
                <Pressable
                  onPress={() => {
                    if (!draft.trim()) return;
                    addPostComment(community.id, item.id, draft);
                    setCommentDrafts((prev) => ({ ...prev, [item.id]: '' }));
                  }}
                  style={styles.sendCmtBtn}>
                  <Send size={15} color={Colors.textOnDark} />
                </Pressable>
              </View>
            </Card>
          );
        }}
      />

      {/* New Post Modal */}
      <Modal
        visible={newPostOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setNewPostOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(insets.bottom + Spacing.base, Spacing.lg) },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Community Discussion</Text>
              <Pressable onPress={() => setNewPostOpen(false)} hitSlop={8}>
                <X size={22} color={Colors.navy} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Headline</Text>
            <TextInput
              value={postTitle}
              onChangeText={setPostTitle}
              placeholder="Share a question, benchmark, or insight..."
              placeholderTextColor={Colors.textLight}
              style={styles.modalInput}
            />

            <Text style={styles.inputLabel}>Details</Text>
            <TextInput
              value={postBody}
              onChangeText={setPostBody}
              placeholder="Write your discussion post..."
              placeholderTextColor={Colors.textLight}
              multiline
              style={[styles.modalInput, styles.modalTextArea]}
            />

            <Button
              title="Publish Post"
              variant="navy"
              size="lg"
              fullWidth
              disabled={!postTitle.trim() || !postBody.trim()}
              onPress={handleCreatePost}
              style={{ marginTop: Spacing.base }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    ...Typography.body,
  },
  listContent: {
    padding: Spacing.base,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  bannerCard: {
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  bannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  memberCount: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  commDesc: {
    ...Typography.body,
    fontSize: 13,
  },
  postCard: {
    gap: Spacing.sm,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  authorRole: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  postTitle: {
    ...Typography.h3,
    fontSize: 15,
  },
  postBody: {
    ...Typography.body,
  },
  engageBar: {
    flexDirection: 'row',
    gap: Spacing.lg,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  engageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  engageText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  commentsBox: {
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    gap: Spacing.xs,
  },
  commentItem: {
    gap: 2,
  },
  commentAuthor: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.navy,
  },
  commentTime: {
    fontWeight: '400',
    color: Colors.textMuted,
  },
  commentText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  commentInput: {
    flex: 1,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    fontSize: 13,
    color: Colors.text,
  },
  sendCmtBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    backgroundColor: Colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 31, 58, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    ...Typography.h2,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.navy,
    marginTop: Spacing.sm,
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.text,
  },
  modalTextArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
});
