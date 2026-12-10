import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ChatView } from '@/components/marketplace/ChatScreen';

export default function ChatRouteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChatView conversationId={id ?? ''} />;
}
