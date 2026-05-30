import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCreateEvent } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { useCommunity } from '@/hooks/useCommunity';

export default function NewEventScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { activeCommunityId } = useCommunity();
  const createEvent = useCreateEvent();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  async function handleCreate() {
    if (!title.trim()) { Alert.alert('Title required'); return; }
    if (!date.trim() || !time.trim()) { Alert.alert('Date and time required'); return; }
    if (!user || !activeCommunityId) return;

    const startTime = new Date(`${date}T${time}`);
    if (isNaN(startTime.getTime())) {
      Alert.alert('Invalid date/time', 'Use format YYYY-MM-DD and HH:MM');
      return;
    }

    createEvent.mutate(
      {
        community_id: activeCommunityId,
        created_by: user.id,
        title: title.trim(),
        description: description.trim() || undefined,
        location: location.trim() || undefined,
        start_time: startTime.toISOString(),
      },
      {
        onSuccess: () => router.back(),
        onError: (err: any) => Alert.alert('Error', err?.message ?? 'Could not create event.'),
      }
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-base text-slate-500">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-base font-bold text-slate-900">New Event</Text>
        <TouchableOpacity
          onPress={handleCreate}
          disabled={createEvent.isPending}
          className="bg-primary rounded-xl px-4 py-1.5"
        >
          {createEvent.isPending
            ? <ActivityIndicator size="small" color="white" />
            : <Text className="text-white font-semibold">Create</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 pt-4">
        {[
          { label: 'Event title *', value: title, onChange: setTitle, placeholder: 'Block party, HOA meeting...' },
          { label: 'Date (YYYY-MM-DD) *', value: date, onChange: setDate, placeholder: '2025-07-04' },
          { label: 'Time (HH:MM) *', value: time, onChange: setTime, placeholder: '14:00' },
          { label: 'Location', value: location, onChange: setLocation, placeholder: 'Maple Street Park' },
        ].map(({ label, value, onChange, placeholder }) => (
          <View key={label} className="mb-4">
            <Text className="text-sm font-semibold text-slate-600 mb-2">{label}</Text>
            <TextInput
              value={value}
              onChangeText={onChange}
              placeholder={placeholder}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900"
            />
          </View>
        ))}

        <View className="mb-8">
          <Text className="text-sm font-semibold text-slate-600 mb-2">Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="What should people know about this event?"
            multiline
            numberOfLines={4}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900 min-h-[100px]"
            textAlignVertical="top"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
