import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QK } from '@/constants/queryKeys';
import * as eventsApi from '@/lib/api/events';
import { useAuth } from './useAuth';
import type { RSVPStatus } from '@/types';

export function useEvents(communityId: string) {
  return useQuery({
    queryKey: QK.events.list(communityId),
    queryFn: () => eventsApi.getEvents(communityId, true),
    enabled: !!communityId,
  });
}

export function useEvent(eventId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: QK.events.detail(eventId),
    queryFn: () => eventsApi.getEvent(eventId, user!.id),
    enabled: !!eventId && !!user,
  });
}

export function useCreateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: eventsApi.createEvent,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.events.list(vars.community_id) });
    },
  });
}

export function useRSVP(eventId: string, communityId: string) {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (status: RSVPStatus | null) =>
      status === null
        ? eventsApi.removeRSVP(eventId, user!.id)
        : eventsApi.upsertRSVP(eventId, user!.id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.events.detail(eventId) });
      qc.invalidateQueries({ queryKey: QK.events.list(communityId) });
    },
  });
}
