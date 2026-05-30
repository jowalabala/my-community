import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Anthropic from 'https://esm.sh/@anthropic-ai/sdk@0.30.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return new Response('Unauthorized', { status: 401 });

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Verify the user token
    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    if (authError || !user) return new Response('Unauthorized', { status: 401 });

    const { question, communityId, history = [] } = await req.json();
    if (!question || !communityId) {
      return new Response('Missing question or communityId', { status: 400 });
    }

    // Verify user is a member of this community
    const { data: membership } = await supabase
      .from('community_members')
      .select('id')
      .eq('community_id', communityId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!membership) return new Response('Not a community member', { status: 403 });

    // Fetch community context in parallel
    const now = new Date().toISOString();
    const thirtyDaysOut = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const [
      { data: community },
      { data: events },
      { data: announcements },
      { data: posts },
      { data: channels },
    ] = await Promise.all([
      supabase.from('communities').select('name, description, city, state').eq('id', communityId).single(),
      supabase.from('events').select('title, start_time, location, description, rsvp_count, is_cancelled')
        .eq('community_id', communityId).gte('start_time', now).lte('start_time', thirtyDaysOut)
        .order('start_time').limit(20),
      supabase.from('announcements').select('title, content, priority, is_pinned, created_at')
        .eq('community_id', communityId)
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order('is_pinned', { ascending: false }).order('created_at', { ascending: false }).limit(15),
      supabase.from('posts').select('content, created_at, author:profiles(full_name)')
        .eq('community_id', communityId).order('created_at', { ascending: false }).limit(10),
      supabase.from('channels').select('name, description').eq('community_id', communityId),
    ]);

    // Build the context block (this will be prompt-cached)
    const contextParts: string[] = [
      `## Community: ${community?.name}`,
      community?.description ? `Description: ${community.description}` : '',
      community?.city ? `Location: ${[community.city, community.state].filter(Boolean).join(', ')}` : '',
    ];

    if (events && events.length > 0) {
      contextParts.push('\n## Upcoming Events (next 30 days)');
      events.forEach((e: any) => {
        const date = new Date(e.start_time).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
        contextParts.push(
          `- **${e.title}** — ${date}${e.location ? ` at ${e.location}` : ''}${e.rsvp_count > 0 ? ` (${e.rsvp_count} going)` : ''}${e.is_cancelled ? ' [CANCELLED]' : ''}${e.description ? `\n  ${e.description.slice(0, 150)}` : ''}`
        );
      });
    } else {
      contextParts.push('\n## Upcoming Events\nNo events scheduled in the next 30 days.');
    }

    if (announcements && announcements.length > 0) {
      contextParts.push('\n## Announcements');
      announcements.forEach((a: any) => {
        const date = new Date(a.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
        contextParts.push(`- [${a.priority.toUpperCase()}${a.is_pinned ? ' 📌' : ''}] **${a.title}** (${date}): ${a.content.slice(0, 300)}`);
      });
    }

    if (posts && posts.length > 0) {
      contextParts.push('\n## Recent Community Posts');
      posts.forEach((p: any) => {
        if (!p.content) return;
        const date = new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const author = (p.author as any)?.full_name ?? 'A neighbor';
        contextParts.push(`- ${author} (${date}): "${p.content.slice(0, 200)}"`);
      });
    }

    if (channels && channels.length > 0) {
      const channelNames = channels.map((c: any) => `#${c.name}`).join(', ');
      contextParts.push(`\n## Chat Channels\nAvailable: ${channelNames}`);
    }

    const contextBlock = contextParts.filter(Boolean).join('\n');

    // Call Claude API with prompt caching on the context block
    const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! });

    const stream = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      stream: true,
      system: [
        {
          type: 'text',
          text: `You are a helpful AI assistant for a residential community app. Answer questions using only the community information provided below. Be friendly, concise, and helpful. If you don't have information about something, say so honestly rather than guessing.`,
        },
        {
          type: 'text',
          text: contextBlock,
          // @ts-ignore — cache_control is supported in the SDK but may not be typed yet
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        ...history.slice(-10), // keep last 10 turns for context
        { role: 'user', content: question },
      ],
    });

    // Stream the response back as SSE
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            const data = JSON.stringify({ delta: { text: event.delta.text } });
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (err) {
    console.error('ask-community error:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
