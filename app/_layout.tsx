import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { useCommunityStore } from '@/store/communityStore';
import { getProfile } from '@/lib/api/profiles';
import { getJoinedCommunities } from '@/lib/api/communities';
import { registerForPushNotifications } from '@/lib/notifications';
import '../global.css';

function AuthGate() {
  const router = useRouter();
  const segments = useSegments();
  const { session, loading, setSession, setProfile, setLoading } = useAuthStore();
  const { setJoinedCommunities, joinedCommunities, clear: clearCommunity } = useCommunityStore();
  const notificationListener = useRef<Notifications.EventSubscription | undefined>(undefined);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      setSession(newSession);

      if (newSession?.user) {
        try {
          const [profile, communities] = await Promise.all([
            getProfile(newSession.user.id),
            getJoinedCommunities(newSession.user.id),
          ]);
          setProfile(profile);
          setJoinedCommunities(communities);
          // Register for push notifications after sign-in
          registerForPushNotifications(newSession.user.id);
        } catch {
          // profile may not exist yet on first sign-in — trigger will create it
        }
      } else {
        setProfile(null);
        clearCommunity();
      }
      setLoading(false);
    });

    // Handle notification taps (deep link to screen)
    notificationListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as any;
      if (data?.screen === 'announcement' && data?.announcementId) {
        router.push(`/(app)/(announcements)/${data.announcementId}`);
      } else if (data?.screen === 'event' && data?.eventId) {
        router.push(`/(app)/(events)/${data.eventId}`);
      }
    });

    return () => {
      subscription.unsubscribe();
      notificationListener.current?.remove();
    };
  }, []);

  useEffect(() => {
    if (loading) return;

    const inAuth = segments[0] === '(auth)';

    if (!session) {
      if (!inAuth) router.replace('/(auth)/login');
    } else if (joinedCommunities.length === 0) {
      if (!inAuth) router.replace('/(auth)/onboarding');
    } else {
      if (inAuth) router.replace('/(app)/(feed)');
    }
  }, [session, loading, segments, joinedCommunities.length]);

  return <Slot />;
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <AuthGate />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
