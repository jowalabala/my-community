import { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useMessages } from '@/hooks/useMessages';
import { useAuth } from '@/hooks/useAuth';
import { getChannels } from '@/lib/api/channels';
import { QK } from '@/constants/queryKeys';
import { useCommunity } from '@/hooks/useCommunity';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { MessageInput } from '@/components/chat/MessageInput';
import type { Message } from '@/types';

export default function ChatRoomScreen() {
  const { channelId } = useLocalSearchParams<{ channelId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { activeCommunityId } = useCommunity();
  const { messages, query, send } = useMessages(channelId);
  const [replyTo, setReplyTo] = useState<Message | null>(null);

  const { data: channels = [] } = useQuery({
    queryKey: QK.channels.list(activeCommunityId ?? ''),
    queryFn: () => getChannels(activeCommunityId!),
    enabled: !!activeCommunityId,
  });

  const channel = channels.find((c) => c.id === channelId);

  function handleSend(content: string, imageUrl?: string) {
    if (!user) return;
    send.mutate({
      author_id: user.id,
      content: content || undefined,
      image_url: imageUrl,
      reply_to_id: replyTo?.id,
    });
    setReplyTo(null);
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <View className="w-9 h-9 rounded-xl bg-primary/10 items-center justify-center mr-2">
          <Text className="text-primary font-bold">#</Text>
        </View>
        <Text className="text-lg font-bold text-slate-900 flex-1">
          {channel?.name ?? channelId}
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={0}
      >
        {query.isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (
          <FlashList
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MessageBubble
                message={item}
                isOwn={item.author_id === user?.id}
                onReply={() => setReplyTo(item)}
              />
            )}
            inverted
            onEndReached={() => query.hasNextPage && query.fetchNextPage()}
            onEndReachedThreshold={0.3}
            ListFooterComponent={
              query.isFetchingNextPage ? (
                <View className="py-3 items-center">
                  <ActivityIndicator size="small" color="#2563EB" />
                </View>
              ) : null
            }
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center py-12">
                <Text className="text-slate-400 text-sm">
                  No messages yet — say hello!
                </Text>
              </View>
            }
            contentContainerStyle={{ paddingVertical: 8 }}
          />
        )}

        <MessageInput
          onSend={handleSend}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
          sending={send.isPending}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
