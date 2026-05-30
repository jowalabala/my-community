import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCreateAnnouncement } from '@/hooks/useAnnouncements';
import { useAuth } from '@/hooks/useAuth';
import { useCommunity } from '@/hooks/useCommunity';
import type { AnnouncementPriority } from '@/types';

const PRIORITIES: { value: AnnouncementPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: 'bg-slate-100' },
  { value: 'normal', label: 'Normal', color: 'bg-blue-100' },
  { value: 'high', label: 'High', color: 'bg-orange-100' },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-100' },
];

export default function NewAnnouncementScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { activeCommunityId } = useCommunity();
  const createAnnouncement = useCreateAnnouncement();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<AnnouncementPriority>('normal');
  const [isPinned, setIsPinned] = useState(false);

  async function handleCreate() {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Required fields', 'Please enter title and content.');
      return;
    }
    if (!user || !activeCommunityId) return;

    createAnnouncement.mutate(
      { community_id: activeCommunityId, created_by: user.id, title: title.trim(), content: content.trim(), priority, is_pinned: isPinned },
      {
        onSuccess: () => router.back(),
        onError: (err: any) => Alert.alert('Error', err?.message ?? 'Could not post.'),
      }
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-base text-slate-500">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-base font-bold text-slate-900">New Notice</Text>
        <TouchableOpacity
          onPress={handleCreate}
          disabled={createAnnouncement.isPending}
          className="bg-primary rounded-xl px-4 py-1.5"
        >
          {createAnnouncement.isPending
            ? <ActivityIndicator size="small" color="white" />
            : <Text className="text-white font-semibold">Post</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 pt-4">
        <View className="mb-4">
          <Text className="text-sm font-semibold text-slate-600 mb-2">Title *</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Trash pickup reminder, Pool hours..."
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900"
          />
        </View>

        <View className="mb-4">
          <Text className="text-sm font-semibold text-slate-600 mb-2">Message *</Text>
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Details of the announcement..."
            multiline
            numberOfLines={5}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900 min-h-[120px]"
            textAlignVertical="top"
          />
        </View>

        <View className="mb-4">
          <Text className="text-sm font-semibold text-slate-600 mb-2">Priority</Text>
          <View className="flex-row gap-2">
            {PRIORITIES.map((p) => (
              <TouchableOpacity
                key={p.value}
                onPress={() => setPriority(p.value)}
                className={`flex-1 py-2 rounded-xl items-center border-2 ${
                  priority === p.value ? 'border-primary' : 'border-transparent'
                } ${p.color}`}
              >
                <Text className={`text-sm font-semibold ${priority === p.value ? 'text-primary' : 'text-slate-600'}`}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="flex-row items-center justify-between mb-8 bg-slate-50 rounded-xl px-4 py-3">
          <View>
            <Text className="font-semibold text-slate-800">Pin this notice</Text>
            <Text className="text-xs text-slate-500">Pinned notices appear at the top</Text>
          </View>
          <Switch value={isPinned} onValueChange={setIsPinned} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
