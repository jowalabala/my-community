import { View, Text } from 'react-native';
import type { AnnouncementPriority } from '@/types';

const CONFIG: Record<AnnouncementPriority, { label: string; className: string; textClass: string }> = {
  urgent: { label: '🚨 Urgent', className: 'bg-red-100', textClass: 'text-red-700' },
  high: { label: '⚠️ High', className: 'bg-orange-100', textClass: 'text-orange-700' },
  normal: { label: 'Notice', className: 'bg-blue-100', textClass: 'text-blue-700' },
  low: { label: 'Info', className: 'bg-slate-100', textClass: 'text-slate-600' },
};

export function PriorityBadge({ priority }: { priority: AnnouncementPriority }) {
  const cfg = CONFIG[priority];
  return (
    <View className={`rounded-full px-2.5 py-0.5 self-start ${cfg.className}`}>
      <Text className={`text-xs font-semibold ${cfg.textClass}`}>{cfg.label}</Text>
    </View>
  );
}
