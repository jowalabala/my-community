import { View, Text, Image } from 'react-native';
import { formatDistanceToNow } from 'date-fns';
import type { Comment } from '@/types';

interface Props {
  comment: Comment;
  currentUserId: string;
}

export function CommentRow({ comment, currentUserId }: Props) {
  const isOwn = comment.author_id === currentUserId;
  return (
    <View className="flex-row px-4 py-3">
      <View className="w-8 h-8 rounded-full bg-slate-200 items-center justify-center mr-2 mt-0.5">
        {comment.author?.avatar_url ? (
          <Image source={{ uri: comment.author.avatar_url }} className="w-8 h-8 rounded-full" />
        ) : (
          <Text className="text-slate-600 text-xs font-bold">
            {comment.author?.full_name?.[0]?.toUpperCase() ?? '?'}
          </Text>
        )}
      </View>
      <View className="flex-1 bg-slate-50 rounded-2xl px-3 py-2">
        <View className="flex-row items-baseline gap-2">
          <Text className="text-sm font-semibold text-slate-900">
            {isOwn ? 'You' : comment.author?.full_name}
          </Text>
          <Text className="text-xs text-slate-400">
            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
          </Text>
        </View>
        <Text className="text-sm text-slate-700 mt-0.5">{comment.content}</Text>
      </View>
    </View>
  );
}
