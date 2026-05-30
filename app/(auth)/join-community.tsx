import { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useCommunityStore } from '@/store/communityStore';
import { getCommunityByCode, searchCommunities, joinCommunity, getMyJoinRequestStatus, submitJoinRequest } from '@/lib/api/communities';
import type { Community } from '@/types';
import { Colors } from '@/constants/colors';

export default function JoinCommunityScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { addCommunity } = useCommunityStore();

  const [codeInput, setCodeInput] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchResults, setSearchResults] = useState<Community[]>([]);
  const [searching, setSearching] = useState(false);
  const [joining, setJoining] = useState(false);
  const [preview, setPreview] = useState<Community | null>(null);

  const handleCodeSubmit = async () => {
    if (!codeInput.trim()) return;
    setJoining(true);
    try {
      const community = await getCommunityByCode(codeInput.trim());
      if (!community) {
        Alert.alert('Not found', 'No community found with that code.');
        return;
      }
      setPreview(community);
    } finally {
      setJoining(false);
    }
  };

  const handleSearch = useCallback(async (text: string) => {
    setSearchInput(text);
    if (text.length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const results = await searchCommunities(text);
      setSearchResults(results);
    } finally {
      setSearching(false);
    }
  }, []);

  const handleJoin = async (community: Community) => {
    if (!user) return;
    setJoining(true);
    try {
      if (community.join_mode === 'approval_required') {
        const existing = await getMyJoinRequestStatus(community.id, user.id);
        if (existing?.status === 'pending') {
          Alert.alert('Request pending', 'Your join request is awaiting approval.');
          return;
        }
        await submitJoinRequest({ community_id: community.id, user_id: user.id });
        Alert.alert('Request sent', 'Your request to join has been submitted for review.');
        router.back();
        return;
      }

      await joinCommunity(community.id, user.id);
      addCommunity(community);
      router.replace('/(app)/(feed)');
    } catch (err: any) {
      if (err?.code === '23505') {
        Alert.alert('Already a member', 'You are already in this community.');
      } else {
        Alert.alert('Error', err?.message ?? 'Could not join. Please try again.');
      }
    } finally {
      setJoining(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-slate-900">Join a Community</Text>
      </View>

      <View className="px-4">
        {/* Code entry */}
        <Text className="text-sm font-semibold text-slate-600 mb-2">Enter join code</Text>
        <View className="flex-row gap-2 mb-6">
          <TextInput
            value={codeInput}
            onChangeText={(t) => setCodeInput(t.toUpperCase())}
            placeholder="e.g. OAKDALE1"
            autoCapitalize="characters"
            maxLength={8}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base font-mono text-slate-900"
          />
          <TouchableOpacity
            onPress={handleCodeSubmit}
            disabled={joining || !codeInput.trim()}
            className="bg-primary rounded-xl px-4 py-3 items-center justify-center"
          >
            {joining ? <ActivityIndicator size="small" color="white" /> : <Text className="text-white font-semibold">Find</Text>}
          </TouchableOpacity>
        </View>

        {/* Preview on code match */}
        {preview && (
          <CommunityPreviewCard
            community={preview}
            onJoin={() => handleJoin(preview)}
            joining={joining}
          />
        )}

        <View className="flex-row items-center my-4">
          <View className="flex-1 h-px bg-slate-200" />
          <Text className="mx-4 text-slate-400 text-sm">or search by name</Text>
          <View className="flex-1 h-px bg-slate-200" />
        </View>

        {/* Name search */}
        <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-xl px-4 mb-3">
          <Ionicons name="search" size={18} color="#94A3B8" />
          <TextInput
            value={searchInput}
            onChangeText={handleSearch}
            placeholder="Search communities..."
            className="flex-1 py-3 ml-2 text-base text-slate-900"
          />
          {searching && <ActivityIndicator size="small" color={Colors.muted} />}
        </View>
      </View>

      <FlatList
        data={searchResults}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CommunityPreviewCard
            community={item}
            onJoin={() => handleJoin(item)}
            joining={joining}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        ListEmptyComponent={
          searchInput.length >= 2 && !searching ? (
            <Text className="text-slate-400 text-center py-8">No communities found.</Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

function CommunityPreviewCard({
  community,
  onJoin,
  joining,
}: {
  community: Community;
  onJoin: () => void;
  joining: boolean;
}) {
  const isApproval = community.join_mode === 'approval_required';
  return (
    <View className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-3">
      <Text className="text-base font-bold text-slate-900">{community.name}</Text>
      {community.description ? (
        <Text className="text-sm text-slate-500 mt-1">{community.description}</Text>
      ) : null}
      {community.city ? (
        <Text className="text-xs text-slate-400 mt-1">
          {[community.city, community.state].filter(Boolean).join(', ')}
        </Text>
      ) : null}
      <View className="flex-row items-center mt-2">
        <View className={`px-2 py-0.5 rounded-full mr-2 ${isApproval ? 'bg-amber-100' : 'bg-green-100'}`}>
          <Text className={`text-xs font-medium ${isApproval ? 'text-amber-700' : 'text-green-700'}`}>
            {isApproval ? 'Approval required' : community.join_mode === 'open' ? 'Open' : 'Code required'}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={onJoin}
        disabled={joining}
        className="mt-3 bg-primary rounded-xl py-2.5 items-center"
      >
        {joining
          ? <ActivityIndicator size="small" color="white" />
          : <Text className="text-white font-semibold">{isApproval ? 'Request to Join' : 'Join'}</Text>
        }
      </TouchableOpacity>
    </View>
  );
}
