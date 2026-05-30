import { supabase } from '../supabase';
import type { Channel, Message } from '@/types';

export async function getChannels(communityId: string): Promise<Channel[]> {
  const { data, error } = await supabase
    .from('channels')
    .select('*')
    .eq('community_id', communityId)
    .order('is_default', { ascending: false })
    .order('name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createChannel(params: {
  community_id: string;
  name: string;
  description?: string;
  created_by: string;
}): Promise<Channel> {
  const { data, error } = await supabase
    .from('channels')
    .insert({ ...params, is_default: false })
    .select()
    .single();
  if (error) throw error;
  return data;
}

const MESSAGE_SELECT = '*, author:profiles(*), reply_to:messages!messages_reply_to_id_fkey(*, author:profiles(*))';

export async function getMessages(
  channelId: string,
  page: number,
  pageSize = 30
): Promise<Message[]> {
  const from = page * pageSize;
  const to = from + pageSize - 1;

  const { data, error } = await supabase
    .from('messages')
    .select(MESSAGE_SELECT)
    .eq('channel_id', channelId)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return data ?? [];
}

export async function sendMessage(params: {
  channel_id: string;
  author_id: string;
  content?: string;
  image_url?: string;
  reply_to_id?: string;
}): Promise<Message> {
  const { data, error } = await supabase
    .from('messages')
    .insert(params)
    .select(MESSAGE_SELECT)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteMessage(messageId: string): Promise<void> {
  const { error } = await supabase
    .from('messages')
    .update({ is_deleted: true, content: null, image_url: null })
    .eq('id', messageId);
  if (error) throw error;
}
