import { useCommunityStore } from '@/store/communityStore';

export function useCommunity() {
  const { activeCommunityId, joinedCommunities, setActiveCommunity } = useCommunityStore();
  const activeCommunity = joinedCommunities.find((c) => c.id === activeCommunityId) ?? null;
  return { activeCommunityId, activeCommunity, joinedCommunities, setActiveCommunity };
}
