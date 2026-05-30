import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCommunity } from '@/hooks/useCommunity';
import { useAuth } from '@/hooks/useAuth';
import { getJoinRequests, reviewJoinRequest } from '@/lib/api/communities';
import { QK } from '@/constants/queryKeys';
import { JoinRequestCard } from '@/components/community/JoinRequestCard';
import { EmptyState } from '@/components/ui/EmptyState';

export default function JoinRequestsScreen() {
  const router = useRouter();
  const { activeCommunityId } = useCommunity();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const { data: requests = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: QK.communities.joinRequests(activeCommunityId ?? ''),
    queryFn: () => getJoinRequests(activeCommunityId!),
    enabled: !!activeCommunityId,
  });

  const review = useMutation({
    mutationFn: ({ requestId, approved, reason }: { requestId: string; approved: boolean; reason?: string }) =>
      reviewJoinRequest(requestId, user!.id, approved, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.communities.joinRequests(activeCommunityId ?? '') });
      qc.invalidateQueries({ queryKey: QK.communities.members(activeCommunityId ?? '') });
    },
    onSettled: () => setProcessingId(null),
  });

  function handleApprove(requestId: string) {
    setProcessingId(requestId);
    review.mutate({ requestId, approved: true });
  }

  function handleDeny(requestId: string) {
    Alert.prompt(
      'Deny request',
      'Optionally add a reason (visible to the applicant)',
      [
        { text: 'Cancel', style: 'cancel', onPress: () => {} },
        {
          text: 'Deny',
          style: 'destructive',
          onPress: (reason?: string) => {
            setProcessingId(requestId);
            review.mutate({ requestId, approved: false, reason: reason?.trim() || undefined });
          },
        },
      ],
      'plain-text'
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-slate-900 flex-1">Join Requests</Text>
        {requests.length > 0 && (
          <View className="bg-primary rounded-full w-6 h-6 items-center justify-center">
            <Text className="text-white text-xs font-bold">{requests.length}</Text>
          </View>
        )}
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-4 pt-4"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        >
          {requests.length === 0 ? (
            <EmptyState
              icon="person-add-outline"
              title="No pending requests"
              description="New join requests will appear here."
            />
          ) : (
            requests.map((request) => (
              <JoinRequestCard
                key={request.id}
                request={request}
                onApprove={() => handleApprove(request.id)}
                onDeny={() => handleDeny(request.id)}
                loading={processingId === request.id}
              />
            ))
          )}
          <View className="h-6" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
