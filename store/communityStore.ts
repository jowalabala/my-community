import { create } from 'zustand';
import type { Community } from '@/types';

interface CommunityState {
  activeCommunityId: string | null;
  joinedCommunities: Community[];
  setActiveCommunity: (id: string) => void;
  setJoinedCommunities: (communities: Community[]) => void;
  addCommunity: (community: Community) => void;
  removeCommunity: (id: string) => void;
  clear: () => void;
}

export const useCommunityStore = create<CommunityState>((set, get) => ({
  activeCommunityId: null,
  joinedCommunities: [],
  setActiveCommunity: (id) => set({ activeCommunityId: id }),
  setJoinedCommunities: (communities) => set({
    joinedCommunities: communities,
    activeCommunityId: get().activeCommunityId ?? communities[0]?.id ?? null,
  }),
  addCommunity: (community) => set((state) => ({
    joinedCommunities: [...state.joinedCommunities, community],
    activeCommunityId: state.activeCommunityId ?? community.id,
  })),
  removeCommunity: (id) => set((state) => {
    const remaining = state.joinedCommunities.filter((c) => c.id !== id);
    return {
      joinedCommunities: remaining,
      activeCommunityId: state.activeCommunityId === id
        ? (remaining[0]?.id ?? null)
        : state.activeCommunityId,
    };
  }),
  clear: () => set({ activeCommunityId: null, joinedCommunities: [] }),
}));
