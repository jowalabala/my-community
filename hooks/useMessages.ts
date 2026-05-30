import { useState, useEffect, useCallback } from 'react';
import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import * as channelsApi from '@/lib/api/channels';
import { QK } from '@/constants/queryKeys';
import { useChatStore } from '@/store/chatStore';
import type { Message } from '@/types';

const PAGE_SIZE = 30;

export function useMessages(channelId: string) {
  const [newMessages, setNewMessages] = useState<Message[]>([]);
  const { markChannelRead } = useChatStore();

  const query = useInfiniteQuery({
    queryKey: QK.messages.list(channelId),
    queryFn: ({ pageParam = 0 }) => channelsApi.getMessages(channelId, pageParam, PAGE_SIZE),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAGE_SIZE ? allPages.length : undefined,
    initialPageParam: 0,
    enabled: !!channelId,
  });

  // Real-time subscription
  useEffect(() => {
    if (!channelId) return;
    setNewMessages([]);
    markChannelRead(channelId);

    const channel = supabase
      .channel(`messages:${channelId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `channel_id=eq.${channelId}`,
        },
        async (payload) => {
          // Fetch the full message with author join
          const { data } = await supabase
            .from('messages')
            .select('*, author:profiles(*), reply_to:messages!messages_reply_to_id_fkey(*, author:profiles(*))')
            .eq('id', payload.new.id)
            .single();
          if (data) {
            setNewMessages((prev) => {
              if (prev.some((m) => m.id === data.id)) return prev;
              return [data, ...prev];
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [channelId, markChannelRead]);

  const send = useMutation({
    mutationFn: (params: { content?: string; image_url?: string; reply_to_id?: string; author_id: string }) =>
      channelsApi.sendMessage({ channel_id: channelId, ...params }),
    onSuccess: (message) => {
      // Dedup: realtime may already have added this message
      setNewMessages((prev) => {
        if (prev.some((m) => m.id === message.id)) return prev;
        return [message, ...prev];
      });
    },
  });

  const allMessages = [
    ...newMessages,
    ...(query.data?.pages.flat() ?? []),
  ].filter((msg, idx, arr) => arr.findIndex((m) => m.id === msg.id) === idx);

  return { messages: allMessages, query, send };
}
