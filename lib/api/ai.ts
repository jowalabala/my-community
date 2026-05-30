import { supabase } from '../supabase';
import type { AIMessage } from '@/types';

export async function askCommunity(params: {
  question: string;
  communityId: string;
  history: AIMessage[];
}): Promise<ReadableStream<Uint8Array>> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/ask-community`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(params),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(err || 'AI request failed');
  }

  return response.body!;
}

export async function getConversationHistory(
  communityId: string,
  userId: string
): Promise<AIMessage[]> {
  const { data } = await supabase
    .from('ai_conversations')
    .select('messages')
    .eq('community_id', communityId)
    .eq('user_id', userId)
    .maybeSingle();
  return (data?.messages as AIMessage[]) ?? [];
}

export async function saveConversationHistory(
  communityId: string,
  userId: string,
  messages: AIMessage[]
): Promise<void> {
  const { error } = await supabase.from('ai_conversations').upsert(
    {
      community_id: communityId,
      user_id: userId,
      messages,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'community_id,user_id' }
  );
  if (error) throw error;
}
