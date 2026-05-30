import { useState } from 'react';
import { View, Text, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useEvents } from '@/hooks/useEvents';
import { useCommunity } from '@/hooks/useCommunity';
import { CommunityPicker } from '@/components/layout/CommunityPicker';
import { EventCard } from '@/components/events/EventCard';
import { EmptyState } from '@/components/ui/EmptyState';

export default function EventsScreen() {
  const router = useRouter();
  const { activeCommunityId } = useCommunity();
  const { data: events = [], isLoading, refetch, isRefetching } = useEvents(activeCommunityId ?? '');

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <CommunityPicker />
        <TouchableOpacity
          onPress={() => router.push('/(app)/(events)/new-event')}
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
        <FlashList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <EventCard event={item} onPress={() => router.push(`/(app)/(events)/${item.id}`)} />
          )}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <EmptyState
              icon="calendar-outline"
              title="No upcoming events"
              description="Create the first event for your community!"
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
