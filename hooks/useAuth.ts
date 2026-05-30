import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const { session, profile, loading } = useAuthStore();
  return {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAuthenticated: !!session,
  };
}
