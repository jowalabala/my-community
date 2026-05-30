import { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { QK } from '@/constants/queryKeys';
import { getPost } from '@/lib/api/posts';
import { useComments, useLikePost } from '@/hooks/usePosts';
import { useAuth } from '@/hooks/useAuth';
import { PostCard } from '@/components/feed/PostCard';
import { CommentRow } from '@/components/feed/CommentRow';

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const likePost = useLikePost();
  const [commentText, setCommentText] = useState('');

  const { data: post, isLoading } = useQuery({
    queryKey: QK.posts.detail(id),
    queryFn: () => getPost(id, user?.id ?? ''),
    enabled: !!id && !!user,
  });

  const { data: commentsData, add: addComment } = useComments(id);
  const comments = commentsData?.pages.flat() ?? [];

  function handleLike() {
    if (!post) return;
    likePost.mutate({
      postId: post.id,
      communityId: post.community_id,
      liked: post.liked_by_me ?? false,
    });
  }

  function handleAddComment() {
    if (!commentText.trim()) return;
    addComment.mutate(commentText.trim(), { onSuccess: () => setCommentText('') });
  }

  if (isLoading || !post) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900">Post</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={88}
      >
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <View>
              <PostCard
                post={post}
                onLike={handleLike}
                onComment={() => {}}
                onAuthorPress={() => {}}
                showCommentInput={false}
              />
              <View className="px-4 py-2 border-t border-slate-100">
                <Text className="text-sm font-semibold text-slate-500">
                  {post.comment_count} Comment{post.comment_count !== 1 ? 's' : ''}
                </Text>
              </View>
            </View>
          }
          renderItem={({ item }) => <CommentRow comment={item} currentUserId={user?.id ?? ''} />}
          contentContainerStyle={{ paddingBottom: 16 }}
          ListEmptyComponent={
            <Text className="text-slate-400 text-center py-6 text-sm">
              No comments yet. Be the first!
            </Text>
          }
        />

        {/* Comment input */}
        <View className="flex-row items-center px-4 py-3 border-t border-slate-100 bg-white">
          <TextInput
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Add a comment..."
            className="flex-1 bg-slate-50 rounded-2xl px-4 py-2.5 text-base text-slate-900 mr-2"
          />
          <TouchableOpacity
            onPress={handleAddComment}
            disabled={!commentText.trim() || addComment.isPending}
            className={`w-9 h-9 rounded-full items-center justify-center ${commentText.trim() ? 'bg-primary' : 'bg-slate-200'}`}
          >
            {addComment.isPending
              ? <ActivityIndicator size="small" color="white" />
              : <Ionicons name="send" size={16} color={commentText.trim() ? 'white' : '#94A3B8'} />
            }
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
