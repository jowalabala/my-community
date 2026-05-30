import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { useEvent, useRSVP } from '@/hooks/useEvents';
import { useCommunity } from '@/hooks/useCommunity';
import { RSVPButton } from '@/components/events/RSVPButton';
import type { RSVPStatus } from '@/types';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { activeCommunityId } = useCommunity();
  const { data: event, isLoading } = useEvent(id);
  const rsvp = useRSVP(id, activeCommunityId ?? '');

  if (isLoading || !event) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  function handleRSVP(status: RSVPStatus | null) {
    rsvp.mutate(status);
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900 flex-1" numberOfLines={1}>
          {event.title}
        </Text>
      </View>

      <ScrollView className="flex-1">
        {event.image_url ? (
          <Image source={{ uri: event.image_url }} className="w-full h-48" resizeMode="cover" />
        ) : (
          <View className="w-full h-32 bg-primary/10 items-center justify-center">
            <Ionicons name="calendar" size={48} color="#2563EB" />
          </View>
        )}

        <View className="px-4 py-5">
          {event.is_cancelled && (
            <View className="bg-red-100 rounded-xl px-3 py-2 mb-4">
              <Text className="text-red-700 font-semibold text-sm">This event has been cancelled</Text>
            </View>
          )}

          <Text className="text-2xl font-bold text-slate-900 mb-4">{event.title}</Text>

          {/* Date */}
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 bg-primary/10 rounded-xl items-center justify-center mr-3">
              <Ionicons name="calendar" size={20} color="#2563EB" />
            </View>
            <View>
              <Text className="font-semibold text-slate-900">
                {format(new Date(event.start_time), 'EEEE, MMMM d, yyyy')}
              </Text>
              <Text className="text-sm text-slate-500">
                {format(new Date(event.start_time), 'h:mm a')}
                {event.end_time ? ` – ${format(new Date(event.end_time), 'h:mm a')}` : ''}
              </Text>
            </View>
          </View>

          {/* Location */}
          {event.location && (
            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 bg-primary/10 rounded-xl items-center justify-center mr-3">
                <Ionicons name="location" size={20} color="#2563EB" />
              </View>
              <Text className="text-slate-700 flex-1">{event.location}</Text>
            </View>
          )}

          {/* RSVP count */}
          <View className="flex-row items-center mb-5">
            <View className="w-10 h-10 bg-primary/10 rounded-xl items-center justify-center mr-3">
              <Ionicons name="people" size={20} color="#2563EB" />
            </View>
            <Text className="text-slate-700">
              {event.rsvp_count} {event.rsvp_count === 1 ? 'person' : 'people'} going
            </Text>
          </View>

          {/* Description */}
          {event.description && (
            <View className="mb-6">
              <Text className="text-base font-semibold text-slate-800 mb-2">About this event</Text>
              <Text className="text-slate-600 leading-relaxed">{event.description}</Text>
            </View>
          )}

          {/* RSVP buttons */}
          {!event.is_cancelled && (
            <RSVPButton
              currentStatus={event.my_rsvp ?? null}
              onSelect={handleRSVP}
              loading={rsvp.isPending}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
