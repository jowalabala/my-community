import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import type { Post } from '@/types';

interface Props {
  post: Post;
  onLike: () => void;
  onComment: () => void;
  onAuthorPress: () => void;
  showCommentInput?: boolean;
}

export function PostCard({ post, onLike, onComment, onAuthorPress }: Props) {
  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true });

  return (
    <View className="border-b border-slate-100 py-4">
      {/* Author row */}
      <TouchableOpacity onPress={onAuthorPress} className="flex-row items-center px-4 mb-3">
        <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
          {post.author?.avatar_url ? (
            <Image source={{ uri: post.author.avatar_url }} className="w-10 h-10 rounded-full" />
          ) : (
            <Text className="text-primary font-bold">
              {post.author?.full_name?.[0]?.toUpperCase() ?? '?'}
            </Text>
          )}
        </View>
        <View>
          <Text className="font-semibold text-slate-900">{post.author?.full_name}</Text>
          <Text className="text-xs text-slate-400">{timeAgo}</Text>
        </View>
      </TouchableOpacity>

      {/* Content */}
      {post.content ? (
        <Text className="px-4 text-base text-slate-800 mb-3 leading-relaxed">{post.content}</Text>
      ) : null}

      {/* Images */}
      {post.image_urls.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3 pl-4">
          {post.image_urls.map((url, idx) => (
            <Image
              key={url}
              source={{ uri: url }}
              className="w-64 h-48 rounded-2xl mr-2"
              resizeMode="cover"
            />
          ))}
        </ScrollView>
      )}

      {/* Actions */}
      <View className="flex-row items-center px-4 gap-5">
        <TouchableOpacity onPress={onLike} className="flex-row items-center">
          <Ionicons
            name={post.liked_by_me ? 'heart' : 'heart-outline'}
            size={22}
            color={post.liked_by_me ? '#DC2626' : '#94A3B8'}
          />
          {post.like_count > 0 && (
            <Text className={`ml-1 text-sm font-semibold ${post.liked_by_me ? 'text-red-500' : 'text-slate-400'}`}>
              {post.like_count}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={onComment} className="flex-row items-center">
          <Ionicons name="chatbubble-outline" size={20} color="#94A3B8" />
          {post.comment_count > 0 && (
            <Text className="ml-1 text-sm font-semibold text-slate-400">{post.comment_count}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
