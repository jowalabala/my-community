import { supabase } from '../supabase';
import type { Announcement, AnnouncementPriority } from '@/types';

const ANNOUNCEMENT_SELECT = '*, author:profiles!announcements_created_by_fkey(*)';

export async function getAnnouncements(communityId: string): Promise<Announcement[]> {
  const { data, error } = await supabase
    .from('announcements')
    .select(ANNOUNCEMENT_SELECT)
    .eq('community_id', communityId)
    .or('expires_at.is.null,expires_at.gt.' + new Date().toISOString())
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getAnnouncement(id: string): Promise<Announcement> {
  const { data, error } = await supabase
    .from('announcements')
    .select(ANNOUNCEMENT_SELECT)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function createAnnouncement(params: {
  community_id: string;
  created_by: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  is_pinned: boolean;
  expires_at?: string;
  image_url?: string;
}): Promise<Announcement> {
  const { data, error } = await supabase
    .from('announcements')
    .insert(params)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateAnnouncement(
  id: string,
  updates: Partial<Pick<Announcement, 'title' | 'content' | 'priority' | 'is_pinned' | 'expires_at'>>
): Promise<Announcement> {
  const { data, error } = await supabase
    .from('announcements')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const { error } = await supabase.from('announcements').delete().eq('id', id);
  if (error) throw error;
}
