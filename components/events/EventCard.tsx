import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import type { Event } from '@/types';

interface Props {
  event: Event;
  onPress: () => void;
}

export function EventCard({ event, onPress }: Props) {
  const date = new Date(event.start_time);

  return (
    <TouchableOpacity
      onPress={onPress}
      className={`bg-white border rounded-2xl p-4 mb-3 ${
        event.is_cancelled ? 'border-slate-200 opacity-60' : 'border-slate-200'
      }`}
      style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1 }}
    >
      <View className="flex-row">
        {/* Date chip */}
        <View className="w-12 h-12 bg-primary/10 rounded-xl items-center justify-center mr-3">
          <Text className="text-xs font-bold text-primary uppercase">{format(date, 'MMM')}</Text>
          <Text className="text-lg font-bold text-primary leading-tight">{format(date, 'd')}</Text>
        </View>

        <View className="flex-1">
          <View className="flex-row items-start justify-between">
            <Text className="font-bold text-slate-900 flex-1 mr-2" numberOfLines={2}>
              {event.title}
            </Text>
            {event.is_cancelled && (
              <View className="bg-red-100 rounded-full px-2 py-0.5">
                <Text className="text-red-600 text-xs font-semibold">Cancelled</Text>
              </View>
            )}
          </View>

          <Text className="text-sm text-slate-500 mt-0.5">{format(date, 'h:mm a')}</Text>

          {event.location ? (
            <View className="flex-row items-center mt-1">
              <Ionicons name="location-outline" size={12} color="#94A3B8" />
              <Text className="text-xs text-slate-400 ml-1" numberOfLines={1}>{event.location}</Text>
            </View>
          ) : null}

          {event.rsvp_count > 0 && (
            <View className="flex-row items-center mt-1">
              <Ionicons name="people-outline" size={12} color="#94A3B8" />
              <Text className="text-xs text-slate-400 ml-1">{event.rsvp_count} going</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}
