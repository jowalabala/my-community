import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QK } from '@/constants/queryKeys';
import * as announcementsApi from '@/lib/api/announcements';

export function useAnnouncements(communityId: string) {
  return useQuery({
    queryKey: QK.announcements.list(communityId),
    queryFn: () => announcementsApi.getAnnouncements(communityId),
    enabled: !!communityId,
  });
}

export function useAnnouncement(id: string) {
  return useQuery({
    queryKey: QK.announcements.detail(id),
    queryFn: () => announcementsApi.getAnnouncement(id),
    enabled: !!id,
  });
}

export function useCreateAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: announcementsApi.createAnnouncement,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.announcements.list(vars.community_id) });
    },
  });
}
