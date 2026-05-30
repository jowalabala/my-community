import { View, Text, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAnnouncements } from '@/hooks/useAnnouncements';
import { useCommunity } from '@/hooks/useCommunity';
import { AnnouncementCard } from '@/components/announcements/AnnouncementCard';
import { CommunityPicker } from '@/components/layout/CommunityPicker';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Announcement } from '@/types';

export default function AnnouncementsScreen() {
  const router = useRouter();
  const { activeCommunityId } = useCommunity();
  const { data: announcements = [], isLoading, refetch, isRefetching } = useAnnouncements(activeCommunityId ?? '');

  const pinned = announcements.filter((a) => a.is_pinned);
  const rest = announcements.filter((a) => !a.is_pinned);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <CommunityPicker />
        <TouchableOpacity
          onPress={() => router.push('/(app)/(announcements)/new-announcement')}
          className="w-9 h-9 bg-primary rounded-full items-center justify-center"
        >
          <Ionicons name="add" size={22} color="white" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        >
          {pinned.length > 0 && (
            <View className="px-4 pt-4">
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
                📌 Pinned
              </Text>
              {pinned.map((a) => (
                <AnnouncementCard
                  key={a.id}
                  announcement={a}
                  onPress={() => router.push(`/(app)/(announcements)/${a.id}`)}
                />
              ))}
            </View>
          )}

          <View className="px-4 pt-4 pb-6">
            {rest.length > 0 && (
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
                Recent
              </Text>
            )}
            {rest.map((a) => (
              <AnnouncementCard
                key={a.id}
                announcement={a}
                onPress={() => router.push(`/(app)/(announcements)/${a.id}`)}
              />
            ))}

            {announcements.length === 0 && (
              <EmptyState
                icon="megaphone-outline"
                title="No announcements"
                description="Community announcements will appear here."
              />
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
