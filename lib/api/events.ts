import { supabase } from '../supabase';
import type { Event, RSVPStatus } from '@/types';

const EVENT_SELECT = '*, organizer:profiles!events_created_by_fkey(*)';

export async function getEvents(communityId: string, upcoming = true): Promise<Event[]> {
  let query = supabase
    .from('events')
    .select(EVENT_SELECT)
    .eq('community_id', communityId)
    .order('start_time', { ascending: true });

  if (upcoming) {
    query = query.gte('start_time', new Date().toISOString());
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getEvent(eventId: string, userId: string): Promise<Event> {
  const [{ data: event, error }, { data: rsvp }] = await Promise.all([
    supabase.from('events').select(EVENT_SELECT).eq('id', eventId).single(),
    supabase.from('event_rsvps').select('status').eq('event_id', eventId).eq('user_id', userId).maybeSingle(),
  ]);

  if (error) throw error;
  return { ...event, my_rsvp: rsvp?.status ?? null };
}

export async function createEvent(params: {
  community_id: string;
  created_by: string;
  title: string;
  description?: string;
  location?: string;
  image_url?: string;
  start_time: string;
  end_time?: string;
}): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .insert(params)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateEvent(
  eventId: string,
  updates: Partial<Pick<Event, 'title' | 'description' | 'location' | 'start_time' | 'end_time' | 'is_cancelled'>>
): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', eventId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function upsertRSVP(
  eventId: string,
  userId: string,
  status: RSVPStatus
): Promise<void> {
  const { error } = await supabase.from('event_rsvps').upsert(
    { event_id: eventId, user_id: userId, status, updated_at: new Date().toISOString() },
    { onConflict: 'event_id,user_id' }
  );
  if (error) throw error;
}

export async function removeRSVP(eventId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('event_rsvps')
    .delete()
    .eq('event_id', eventId)
    .eq('user_id', userId);
  if (error) throw error;
}
