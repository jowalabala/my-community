import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useCommunity } from '@/hooks/useCommunity';
import { signOut } from '@/lib/auth';
import { useAuthStore } from '@/store/authStore';
import { useCommunityStore } from '@/store/communityStore';
import { useChatStore } from '@/store/chatStore';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const { joinedCommunities, activeCommunityId, setActiveCommunity } = useCommunity();
  const clearAuth = useAuthStore((s) => s.clear);
  const clearCommunity = useCommunityStore((s) => s.clear);
  const clearChat = useChatStore((s) => s.clear);

  async function handleSignOut() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut();
          } finally {
            clearAuth();
            clearCommunity();
            clearChat();
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-4 py-3 border-b border-slate-100">
        <Text className="text-xl font-bold text-slate-900">Profile</Text>
      </View>

      <ScrollView className="flex-1">
        {/* Profile header */}
        <View className="items-center px-4 py-8">
          <View className="w-20 h-20 rounded-full bg-primary items-center justify-center mb-3">
            <Text className="text-3xl font-bold text-white">
              {profile?.full_name?.[0]?.toUpperCase() ?? '?'}
            </Text>
          </View>
          <Text className="text-xl font-bold text-slate-900">{profile?.full_name}</Text>
          <Text className="text-sm text-slate-500 mt-1">{profile?.email}</Text>
          {profile?.bio && (
            <Text className="text-sm text-slate-600 text-center mt-2 px-8">{profile.bio}</Text>
          )}
          <TouchableOpacity
            onPress={() => router.push('/(app)/(profile)/edit')}
            className="mt-4 border border-slate-200 rounded-xl px-5 py-2"
          >
            <Text className="text-sm font-semibold text-slate-700">Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* My communities */}
        <View className="px-4 mb-6">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
            My Communities
          </Text>
          {joinedCommunities.map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => setActiveCommunity(c.id)}
              className={`flex-row items-center p-4 rounded-2xl mb-2 border ${
                c.id === activeCommunityId ? 'border-primary bg-primary/5' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <View className="w-10 h-10 rounded-xl bg-primary/20 items-center justify-center mr-3">
                <Ionicons name="home" size={18} color="#2563EB" />
              </View>
              <View className="flex-1">
                <Text className={`font-semibold ${c.id === activeCommunityId ? 'text-primary' : 'text-slate-800'}`}>
                  {c.name}
                </Text>
                {c.city && (
                  <Text className="text-xs text-slate-400">
                    {[c.city, c.state].filter(Boolean).join(', ')}
                  </Text>
                )}
              </View>
              {c.id === activeCommunityId && (
                <View className="bg-primary rounded-full px-2 py-0.5">
                  <Text className="text-white text-xs font-semibold">Active</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            onPress={() => router.push('/(auth)/join-community')}
            className="flex-row items-center p-4 rounded-2xl border border-dashed border-slate-300"
          >
            <View className="w-10 h-10 rounded-xl bg-slate-100 items-center justify-center mr-3">
              <Ionicons name="add" size={20} color="#64748B" />
            </View>
            <Text className="text-slate-500 font-medium">Join another community</Text>
          </TouchableOpacity>
        </View>

        {/* Actions */}
        <View className="px-4 mb-8">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
            Settings
          </Text>

          <TouchableOpacity
            onPress={() => router.push('/(app)/(profile)/community')}
            className="flex-row items-center p-4 rounded-2xl bg-slate-50 border border-slate-200 mb-2"
          >
            <Ionicons name="settings-outline" size={20} color="#64748B" className="mr-3" />
            <Text className="ml-3 font-medium text-slate-700 flex-1">Community Settings</Text>
            <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSignOut}
            className="flex-row items-center p-4 rounded-2xl bg-red-50 border border-red-100 mt-4"
          >
            <Ionicons name="log-out-outline" size={20} color="#DC2626" />
            <Text className="ml-3 font-medium text-red-600">Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
