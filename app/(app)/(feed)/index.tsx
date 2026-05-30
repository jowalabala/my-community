import { View, Text, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { usePosts, useCreatePost, useLikePost } from '@/hooks/usePosts';
import { useCommunity } from '@/hooks/useCommunity';
import { useAuth } from '@/hooks/useAuth';
import { PostCard } from '@/components/feed/PostCard';
import { CommunityPicker } from '@/components/layout/CommunityPicker';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Post } from '@/types';

export default function FeedScreen() {
  const router = useRouter();
  const { activeCommunityId, activeCommunity } = useCommunity();
  const { user } = useAuth();
  const likePost = useLikePost();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
    isRefetching,
  } = usePosts(activeCommunityId ?? '');

  const posts = data?.pages.flat() ?? [];

  function handleLike(post: Post) {
    if (!activeCommunityId) return;
    likePost.mutate({ postId: post.id, communityId: activeCommunityId, liked: post.liked_by_me ?? false });
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <CommunityPicker />
        <TouchableOpacity
          onPress={() => router.push('/(app)/(feed)/new-post')}
          className="w-9 h-9 bg-primary rounded-full items-center justify-center"
        >
          <Ionicons name="add" size={22} color="white" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlashList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onLike={() => handleLike(item)}
              onComment={() => router.push(`/(app)/(feed)/post/${item.id}`)}
              onAuthorPress={() => {}}
            />
          )}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View className="py-4 items-center">
                <ActivityIndicator size="small" color="#2563EB" />
              </View>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              icon="image-outline"
              title="No posts yet"
              description={`Be the first to share something with ${activeCommunity?.name ?? 'your community'}!`}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
