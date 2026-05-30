import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUpload } from '@/hooks/useUpload';
import type { Message } from '@/types';

interface Props {
  onSend: (content: string, imageUrl?: string) => void;
  replyTo: Message | null;
  onCancelReply: () => void;
  sending: boolean;
}

export function MessageInput({ onSend, replyTo, onCancelReply, sending }: Props) {
  const [text, setText] = useState('');
  const { pickAndUpload, uploading } = useUpload('chat-images');

  function handleSend() {
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  }

  async function handleImage() {
    const url = await pickAndUpload();
    if (url) onSend('', url);
  }

  return (
    <View className="border-t border-slate-100 bg-white">
      {replyTo && (
        <View className="flex-row items-center px-4 py-2 bg-slate-50 border-b border-slate-100">
          <View className="flex-1">
            <Text className="text-xs font-semibold text-primary">
              Replying to {replyTo.author?.full_name}
            </Text>
            <Text className="text-xs text-slate-500" numberOfLines={1}>
              {replyTo.content ?? '📷 Image'}
            </Text>
          </View>
          <TouchableOpacity onPress={onCancelReply}>
            <Ionicons name="close" size={18} color="#94A3B8" />
          </TouchableOpacity>
        </View>
      )}

      <View className="flex-row items-end px-4 py-3">
        <TouchableOpacity onPress={handleImage} disabled={uploading} className="mr-2 mb-2">
          {uploading
            ? <ActivityIndicator size="small" color="#94A3B8" />
            : <Ionicons name="image-outline" size={24} color="#94A3B8" />
          }
        </TouchableOpacity>

        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message..."
          multiline
          maxLength={1000}
          className="flex-1 bg-slate-50 rounded-2xl px-4 py-2.5 text-base text-slate-900 mr-2 max-h-28"
        />

        <TouchableOpacity
          onPress={handleSend}
          disabled={!text.trim() || sending}
          className={`w-10 h-10 rounded-full items-center justify-center mb-0.5 ${
            text.trim() && !sending ? 'bg-primary' : 'bg-slate-200'
          }`}
        >
          {sending
            ? <ActivityIndicator size="small" color="white" />
            : <Ionicons name="send" size={18} color={text.trim() ? 'white' : '#94A3B8'} />
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}
