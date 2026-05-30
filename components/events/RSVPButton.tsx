import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { RSVPStatus } from '@/types';

interface Props {
  currentStatus: RSVPStatus | null;
  onSelect: (status: RSVPStatus | null) => void;
  loading: boolean;
}

const OPTIONS: { status: RSVPStatus; label: string; icon: string; activeClass: string; activeTextClass: string }[] = [
  { status: 'going', label: 'Going', icon: 'checkmark-circle', activeClass: 'bg-green-500', activeTextClass: 'text-white' },
  { status: 'maybe', label: 'Maybe', icon: 'help-circle', activeClass: 'bg-amber-400', activeTextClass: 'text-white' },
  { status: 'not_going', label: 'Can\'t go', icon: 'close-circle', activeClass: 'bg-slate-400', activeTextClass: 'text-white' },
];

export function RSVPButton({ currentStatus, onSelect, loading }: Props) {
  return (
    <View>
      <Text className="text-base font-semibold text-slate-800 mb-3">RSVP</Text>
      <View className="flex-row gap-2">
        {OPTIONS.map((opt) => {
          const isActive = currentStatus === opt.status;
          return (
            <TouchableOpacity
              key={opt.status}
              onPress={() => onSelect(isActive ? null : opt.status)}
              disabled={loading}
              className={`flex-1 flex-row items-center justify-center py-3 rounded-xl border ${
                isActive
                  ? `${opt.activeClass} border-transparent`
                  : 'bg-white border-slate-200'
              }`}
            >
              {loading && isActive ? (
                <ActivityIndicator size="small" color={isActive ? 'white' : '#94A3B8'} />
              ) : (
                <>
                  <Ionicons
                    name={opt.icon as any}
                    size={16}
                    color={isActive ? 'white' : '#94A3B8'}
                  />
                  <Text className={`ml-1.5 text-sm font-semibold ${isActive ? opt.activeTextClass : 'text-slate-500'}`}>
                    {opt.label}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
