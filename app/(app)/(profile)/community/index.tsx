import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCommunity } from '@/hooks/useCommunity';

export default function CommunitySettingsIndexScreen() {
  const router = useRouter();
  const { activeCommunity } = useCommunity();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-slate-900">Community</Text>
      </View>

      <View className="px-4 pt-4">
        <Text className="text-base font-semibold text-slate-900 mb-4">
          {activeCommunity?.name}
        </Text>

        {([
          { label: 'Members', path: '/(app)/(profile)/community/members', icon: 'people' },
          { label: 'Join Requests', path: '/(app)/(profile)/community/join-requests', icon: 'person-add' },
          { label: 'Settings', path: '/(app)/(profile)/community/settings', icon: 'settings' },
        ] as const).map((item) => (
          <TouchableOpacity
            key={item.label}
            onPress={() => router.push(item.path as any)}
            className="flex-row items-center p-4 rounded-2xl bg-slate-50 border border-slate-200 mb-2"
          >
            <Ionicons name={item.icon as any} size={20} color="#64748B" />
            <Text className="ml-3 font-medium text-slate-700 flex-1">{item.label}</Text>
            <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}
