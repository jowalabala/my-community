import { View, Text, Image, TouchableOpacity } from 'react-native';
import { formatDistanceToNow } from 'date-fns';
import type { Message } from '@/types';

interface Props {
  message: Message;
  isOwn: boolean;
  onReply: () => void;
}

export function MessageBubble({ message, isOwn, onReply }: Props) {
  if (message.is_deleted) {
    return (
      <View className={`px-4 py-1 ${isOwn ? 'items-end' : 'items-start'}`}>
        <View className="bg-slate-100 rounded-2xl px-3 py-2">
          <Text className="text-slate-400 italic text-sm">Message deleted</Text>
        </View>
      </View>
    );
  }

  return (
    <TouchableOpacity
      onLongPress={onReply}
      className={`px-4 py-1 ${isOwn ? 'items-end' : 'items-start'}`}
    >
      {!isOwn && (
        <Text className="text-xs font-semibold text-slate-400 ml-2 mb-1">
          {message.author?.full_name}
        </Text>
      )}

      {/* Reply preview */}
      {message.reply_to && !message.reply_to.is_deleted && (
        <View className={`mb-1 px-3 py-1.5 rounded-xl border-l-2 border-primary/50 bg-slate-100 max-w-[75%]`}>
          <Text className="text-xs font-semibold text-primary">
            {message.reply_to.author?.full_name}
          </Text>
          <Text className="text-xs text-slate-500" numberOfLines={1}>
            {message.reply_to.content ?? '📷 Image'}
          </Text>
        </View>
      )}

      <View
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
          isOwn ? 'bg-primary rounded-tr-sm' : 'bg-slate-100 rounded-tl-sm'
        }`}
      >
        {message.image_url && (
          <Image
            source={{ uri: message.image_url }}
            className="w-48 h-36 rounded-xl mb-1"
            resizeMode="cover"
          />
        )}
        {message.content ? (
          <Text className={`text-base leading-snug ${isOwn ? 'text-white' : 'text-slate-800'}`}>
            {message.content}
          </Text>
        ) : null}
      </View>

      <Text className="text-xs text-slate-300 mt-1 mx-1">
        {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
      </Text>
    </TouchableOpacity>
  );
}
