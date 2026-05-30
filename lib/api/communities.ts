import { supabase } from '../supabase';
import type { Community, CommunityMember, JoinRequest, JoinMode, VerificationType } from '@/types';

export async function getJoinedCommunities(userId: string): Promise<Community[]> {
  const { data, error } = await supabase
    .from('community_members')
    .select('community:communities(*)')
    .eq('user_id', userId);
  if (error) throw error;
  return (data ?? []).map((row: any) => row.community);
}

export async function getCommunityByCode(code: string): Promise<Community | null> {
  const { data, error } = await supabase
    .from('communities')
    .select('*')
    .eq('join_code', code.toUpperCase())
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function searchCommunities(query: string): Promise<Community[]> {
  const { data, error } = await supabase
    .from('communities')
    .select('*')
    .ilike('name', `%${query}%`)
    .limit(10);
  if (error) throw error;
  return data ?? [];
}

export async function joinCommunity(communityId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('community_members')
    .insert({ community_id: communityId, user_id: userId, role: 'member' });
  if (error) throw error;
}

export async function createCommunity(params: {
  name: string;
  description?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  avatar_url?: string;
  join_mode: JoinMode;
  verification_type: VerificationType;
  created_by: string;
}): Promise<Community> {
  const { data, error } = await supabase
    .from('communities')
    .insert(params)
    .select()
    .single();
  if (error) throw error;

  await supabase
    .from('community_members')
    .insert({ community_id: data.id, user_id: params.created_by, role: 'admin' });

  return data;
}

export async function updateCommunity(
  communityId: string,
  updates: Partial<Pick<Community, 'name' | 'description' | 'avatar_url' | 'join_mode' | 'verification_type'>>
): Promise<Community> {
  const { data, error } = await supabase
    .from('communities')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', communityId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getCommunityMembers(communityId: string): Promise<CommunityMember[]> {
  const { data, error } = await supabase
    .from('community_members')
    .select('*, profile:profiles(*)')
    .eq('community_id', communityId)
    .order('joined_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row: any) => ({ ...row, profile: row.profile }));
}

export async function submitJoinRequest(params: {
  community_id: string;
  user_id: string;
  note?: string;
  id_image_url?: string;
}): Promise<JoinRequest> {
  const { data, error } = await supabase
    .from('join_requests')
    .insert(params)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getJoinRequests(communityId: string): Promise<JoinRequest[]> {
  const { data, error } = await supabase
    .from('join_requests')
    .select('*, profile:profiles(*)')
    .eq('community_id', communityId)
    .eq('status', 'pending')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row: any) => ({ ...row, profile: row.profile }));
}

export async function reviewJoinRequest(
  requestId: string,
  reviewerId: string,
  approved: boolean,
  denialReason?: string
): Promise<void> {
  if (approved) {
    const { data: request } = await supabase
      .from('join_requests')
      .select('community_id, user_id')
      .eq('id', requestId)
      .single();
    if (request) {
      await supabase
        .from('community_members')
        .insert({ community_id: request.community_id, user_id: request.user_id, role: 'member' });
    }
  }

  const { error } = await supabase
    .from('join_requests')
    .update({
      status: approved ? 'approved' : 'denied',
      reviewed_by: reviewerId,
      reviewed_at: new Date().toISOString(),
      denial_reason: denialReason ?? null,
    })
    .eq('id', requestId);
  if (error) throw error;
}

export async function getMyJoinRequestStatus(
  communityId: string,
  userId: string
): Promise<JoinRequest | null> {
  const { data } = await supabase
    .from('join_requests')
    .select('*')
    .eq('community_id', communityId)
    .eq('user_id', userId)
    .maybeSingle();
  return data;
}
