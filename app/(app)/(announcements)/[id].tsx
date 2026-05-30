import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { useAnnouncement } from '@/hooks/useAnnouncements';
import { PriorityBadge } from '@/components/announcements/PriorityBadge';

export default function AnnouncementDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: announcement, isLoading } = useAnnouncement(id);

  if (isLoading || !announcement) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900 flex-1" numberOfLines={1}>
          Notice
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 py-5">
        <View className="flex-row items-center gap-2 mb-3">
          <PriorityBadge priority={announcement.priority} />
          {announcement.is_pinned && (
            <View className="bg-slate-100 rounded-full px-2 py-0.5">
              <Text className="text-xs font-semibold text-slate-600">📌 Pinned</Text>
            </View>
          )}
        </View>

        <Text className="text-2xl font-bold text-slate-900 mb-2">{announcement.title}</Text>

        <View className="flex-row items-center mb-4">
          <Text className="text-sm text-slate-400">
            {announcement.author?.full_name} · {format(new Date(announcement.created_at), 'MMM d, yyyy')}
          </Text>
        </View>

        {announcement.image_url && (
          <Image
            source={{ uri: announcement.image_url }}
            className="w-full h-48 rounded-2xl mb-4"
            resizeMode="cover"
          />
        )}

        <Text className="text-base text-slate-700 leading-relaxed">{announcement.content}</Text>

        {announcement.expires_at && (
          <View className="mt-6 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <Text className="text-sm text-amber-700">
              Expires {format(new Date(announcement.expires_at), 'MMM d, yyyy')}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
