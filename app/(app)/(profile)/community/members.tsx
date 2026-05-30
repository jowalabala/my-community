import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCommunity } from '@/hooks/useCommunity';
import { useAuth } from '@/hooks/useAuth';
import { getCommunityMembers } from '@/lib/api/communities';
import { supabase } from '@/lib/supabase';
import { QK } from '@/constants/queryKeys';
import type { CommunityMember, CommunityRole } from '@/types';

const ROLE_LABEL: Record<CommunityRole, string> = {
  admin: 'Admin',
  moderator: 'Mod',
  member: 'Member',
};

const ROLE_COLOR: Record<CommunityRole, string> = {
  admin: 'bg-primary/10 text-primary',
  moderator: 'bg-purple-100 text-purple-700',
  member: 'bg-slate-100 text-slate-600',
};

export default function MembersScreen() {
  const router = useRouter();
  const { activeCommunityId } = useCommunity();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: members = [], isLoading } = useQuery({
    queryKey: QK.communities.members(activeCommunityId ?? ''),
    queryFn: () => getCommunityMembers(activeCommunityId!),
    enabled: !!activeCommunityId,
  });

  const myRole = members.find((m) => m.user_id === user?.id)?.role;
  const isAdmin = myRole === 'admin' || myRole === 'moderator';

  const updateRole = useMutation({
    mutationFn: async ({ memberId, role }: { memberId: string; role: CommunityRole }) => {
      const { error } = await supabase
        .from('community_members')
        .update({ role })
        .eq('id', memberId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.communities.members(activeCommunityId ?? '') }),
  });

  function handleRoleChange(member: CommunityMember) {
    if (!isAdmin || member.user_id === user?.id) return;

    const options: CommunityRole[] = ['admin', 'moderator', 'member'];
    const nextOptions = options.filter((r) => r !== member.role);

    Alert.alert(
      `Change role for ${member.profile?.full_name}`,
      `Current role: ${ROLE_LABEL[member.role]}`,
      [
        ...nextOptions.map((role) => ({
          text: `Set as ${ROLE_LABEL[role]}`,
          onPress: () => updateRole.mutate({ memberId: member.id, role }),
        })),
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  }

  function renderMember({ item }: { item: CommunityMember }) {
    const isMe = item.user_id === user?.id;
    const [bgClass, textClass] = ROLE_COLOR[item.role].split(' ');

    return (
      <TouchableOpacity
        onPress={() => handleRoleChange(item)}
        disabled={!isAdmin || isMe}
        className="flex-row items-center px-4 py-3 border-b border-slate-100"
      >
        <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
          <Text className="text-primary font-bold">
            {item.profile?.full_name?.[0]?.toUpperCase() ?? '?'}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="font-semibold text-slate-900">
            {item.profile?.full_name}{isMe ? ' (you)' : ''}
          </Text>
          <Text className="text-xs text-slate-400">{item.profile?.email}</Text>
        </View>
        <View className={`rounded-full px-2 py-0.5 ${bgClass}`}>
          <Text className={`text-xs font-semibold ${textClass}`}>{ROLE_LABEL[item.role]}</Text>
        </View>
        {isAdmin && !isMe && (
          <Ionicons name="chevron-down" size={14} color="#CBD5E1" className="ml-2" />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-slate-900 flex-1">Members</Text>
        <Text className="text-sm text-slate-400">{members.length}</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlatList
          data={members}
          keyExtractor={(item) => item.id}
          renderItem={renderMember}
        />
      )}
    </SafeAreaView>
  );
}
