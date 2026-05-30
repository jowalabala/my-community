import { View, Text, TouchableOpacity } from 'react-native';
import { formatDistanceToNow } from 'date-fns';
import { PriorityBadge } from './PriorityBadge';
import type { Announcement } from '@/types';

interface Props {
  announcement: Announcement;
  onPress: () => void;
}

const URGENCY_BORDER: Record<string, string> = {
  urgent: 'border-red-200 bg-red-50',
  high: 'border-orange-200 bg-orange-50',
  normal: 'border-blue-100 bg-white',
  low: 'border-slate-200 bg-white',
};

export function AnnouncementCard({ announcement, onPress }: Props) {
  const border = URGENCY_BORDER[announcement.priority] ?? URGENCY_BORDER.normal;

  return (
    <TouchableOpacity
      onPress={onPress}
      className={`border rounded-2xl p-4 mb-3 ${border}`}
    >
      <View className="flex-row items-start justify-between mb-2">
        <PriorityBadge priority={announcement.priority} />
        {announcement.is_pinned && (
          <Text className="text-xs text-slate-400">📌</Text>
        )}
      </View>
      <Text className="font-bold text-slate-900 text-base mb-1" numberOfLines={2}>
        {announcement.title}
      </Text>
      <Text className="text-sm text-slate-600 mb-2" numberOfLines={2}>
        {announcement.content}
      </Text>
      <Text className="text-xs text-slate-400">
        {formatDistanceToNow(new Date(announcement.created_at), { addSuffix: true })}
      </Text>
    </TouchableOpacity>
  );
}
