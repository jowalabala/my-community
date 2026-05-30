import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QK } from '@/constants/queryKeys';
import { getProfile, updateProfile } from '@/lib/api/profiles';
import { useAuthStore } from '@/store/authStore';

export function useProfile(userId: string) {
  return useQuery({
    queryKey: QK.profile(userId),
    queryFn: () => getProfile(userId),
    enabled: !!userId,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const setProfile = useAuthStore((s) => s.setProfile);

  return useMutation({
    mutationFn: ({ userId, updates }: {
      userId: string;
      updates: Parameters<typeof updateProfile>[1];
    }) => updateProfile(userId, updates),
    onSuccess: (updated) => {
      setProfile(updated);
      qc.setQueryData(QK.profile(updated.id), updated);
    },
  });
}
