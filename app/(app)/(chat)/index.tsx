import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useCommunity } from '@/hooks/useCommunity';
import { useChatStore } from '@/store/chatStore';
import { getChannels } from '@/lib/api/channels';
import { QK } from '@/constants/queryKeys';
import { CommunityPicker } from '@/components/layout/CommunityPicker';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Channel } from '@/types';

export default function ChannelListScreen() {
  const router = useRouter();
  const { activeCommunityId } = useCommunity();
  const { lastReadAt } = useChatStore();

  const { data: channels = [], isLoading } = useQuery({
    queryKey: QK.channels.list(activeCommunityId ?? ''),
    queryFn: () => getChannels(activeCommunityId!),
    enabled: !!activeCommunityId,
  });

  function renderChannel({ item }: { item: Channel }) {
    return (
      <TouchableOpacity
        onPress={() => router.push(`/(app)/(chat)/${item.id}`)}
        className="flex-row items-center px-4 py-4 border-b border-slate-100"
      >
        <View className="w-11 h-11 rounded-2xl bg-primary/10 items-center justify-center mr-3">
          <Text className="text-primary font-bold text-base">#</Text>
        </View>
        <View className="flex-1">
          <Text className="font-semibold text-slate-900">{item.name}</Text>
          {item.description ? (
            <Text className="text-sm text-slate-400 mt-0.5" numberOfLines={1}>
              {item.description}
            </Text>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <CommunityPicker />
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlashList
          data={channels}
          keyExtractor={(item) => item.id}
          renderItem={renderChannel}
          ListEmptyComponent={
            <EmptyState
              icon="chatbubbles-outline"
              title="No channels yet"
              description="Channels will appear here once your community is set up."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
