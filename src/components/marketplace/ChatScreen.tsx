import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Send } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing } from '@/theme';
import { getImageSource } from '@/utils/images';

interface ChatScreenProps {
  conversationId: string;
}

export function ChatView({ conversationId }: ChatScreenProps) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');
  const listRef = useRef<FlatList>(null);

  const conversation = useAppStore((s) =>
    s.conversations.find((c) => c.id === conversationId)
  );
  const sendMessage = useAppStore((s) => s.sendMessage);
  const markConversationRead = useAppStore((s) => s.markConversationRead);

  useEffect(() => {
    if (conversation && conversation.unreadCount > 0) {
      markConversationRead(conversationId);
    }
  }, [conversationId, conversation, markConversationRead]);

  if (!conversation) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Conversation" showBack />
        <View style={styles.missingWrap}>
          <Text style={styles.missingText}>Conversation not found.</Text>
        </View>
      </View>
    );
  }

  const handleSend = () => {
    if (!draft.trim()) return;
    sendMessage(conversation.id, draft);
    setDraft('');
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
      <ScreenHeader
        title={conversation.participantName}
        subtitle={conversation.participantRoleLabel}
        showBack
        rightAction={
          <Image
            source={getImageSource(conversation.participantAvatarKey)}
            style={styles.headerAvatar}
          />
        }
      />

      <FlatList
        ref={listRef}
        data={conversation.messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => {
          const isMe = item.sender === 'me';
          return (
            <View style={[styles.bubbleRow, isMe ? styles.rowRight : styles.rowLeft]}>
              <View
                style={[
                  styles.bubble,
                  isMe ? styles.bubbleMe : styles.bubbleThem,
                ]}>
                <Text
                  style={[
                    styles.msgText,
                    isMe ? styles.msgTextMe : styles.msgTextThem,
                  ]}>
                  {item.text}
                </Text>
                <Text
                  style={[
                    styles.timeText,
                    isMe ? styles.timeTextMe : styles.timeTextThem,
                  ]}>
                  {item.timestamp}
                </Text>
              </View>
            </View>
          );
        }}
      />

      <View
        style={[
          styles.composerBar,
          { paddingBottom: Math.max(insets.bottom, Spacing.sm) },
        ]}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Write a message..."
          placeholderTextColor={Colors.textLight}
          style={styles.input}
          multiline
          maxLength={600}
        />
        <Pressable
          onPress={handleSend}
          disabled={!draft.trim()}
          style={({ pressed }) => [
            styles.sendBtn,
            !draft.trim() && styles.sendBtnDisabled,
            pressed && styles.pressed,
          ]}>
          <Send size={18} color={Colors.textOnDark} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
  },
  missingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    fontSize: 15,
    color: Colors.textMuted,
  },
  listContent: {
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  bubbleRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  rowRight: {
    justifyContent: 'flex-end',
  },
  rowLeft: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radius.lg,
  },
  bubbleMe: {
    backgroundColor: Colors.navy,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: 4,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 20,
  },
  msgTextMe: {
    color: Colors.textOnDark,
  },
  msgTextThem: {
    color: Colors.text,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
  },
  timeTextMe: {
    color: Colors.textOnDarkMuted,
    textAlign: 'right',
  },
  timeTextThem: {
    color: Colors.textLight,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.text,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    backgroundColor: Colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: Colors.textLight,
  },
  pressed: {
    opacity: 0.85,
  },
});
