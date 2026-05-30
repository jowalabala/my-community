import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

// Called by a Supabase Database Webhook on INSERT into announcements.
// Webhook payload: { type: 'INSERT', table: 'announcements', record: { id, community_id, title, content, priority, ... } }
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const announcement = payload.record;
    if (!announcement) return new Response('No record', { status: 400 });

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Get all member push tokens for this community
    const { data: members } = await supabase
      .from('community_members')
      .select('profile:profiles(push_token)')
      .eq('community_id', announcement.community_id);

    const tokens: string[] = (members ?? [])
      .map((m: any) => m.profile?.push_token)
      .filter((t: string | null): t is string => !!t);

    if (tokens.length === 0) {
      return new Response('No tokens', { status: 200 });
    }

    const priorityMap: Record<string, string> = {
      urgent: 'high',
      high: 'high',
      normal: 'default',
      low: 'default',
    };

    // Send in batches of 100 (Expo limit)
    const BATCH = 100;
    for (let i = 0; i < tokens.length; i += BATCH) {
      const batch = tokens.slice(i, i + BATCH).map((token) => ({
        to: token,
        title: announcement.title,
        body: announcement.content.slice(0, 200),
        priority: priorityMap[announcement.priority] ?? 'default',
        data: {
          screen: 'announcement',
          announcementId: announcement.id,
          communityId: announcement.community_id,
        },
      }));

      await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(batch),
      });
    }

    return new Response(JSON.stringify({ sent: tokens.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('notify-announcement error:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
