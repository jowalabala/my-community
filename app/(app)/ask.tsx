import { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAI } from '@/hooks/useAI';
import { useCommunity } from '@/hooks/useCommunity';
import type { AIMessage } from '@/types';

const SUGGESTED_QUESTIONS = [
  "What's happening this weekend?",
  "Latest announcements?",
  "Upcoming events this month?",
  "What channels are available?",
];

export default function AskScreen() {
  const { activeCommunity } = useCommunity();
  const { messages, streaming, loading, sendMessage, clearHistory } = useAI();
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);

  function handleSend() {
    if (!input.trim() || loading) return;
    const q = input.trim();
    setInput('');
    sendMessage(q);
  }

  function renderMessage({ item }: { item: AIMessage }) {
    const isUser = item.role === 'user';
    return (
      <View className={`px-4 mb-3 ${isUser ? 'items-end' : 'items-start'}`}>
        {!isUser && (
          <View className="flex-row items-center mb-1">
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center mr-1">
              <Ionicons name="sparkles" size={12} color="white" />
            </View>
            <Text className="text-xs font-semibold text-slate-500">
              {activeCommunity?.name ?? 'Community'} AI
            </Text>
          </View>
        )}
        <View
          className={`max-w-[85%] rounded-2xl px-4 py-3 ${
            isUser ? 'bg-primary rounded-tr-sm' : 'bg-slate-100 rounded-tl-sm'
          }`}
        >
          <Text className={`text-base leading-relaxed ${isUser ? 'text-white' : 'text-slate-800'}`}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  }

  const allDisplayMessages: AIMessage[] = [
    ...messages,
    ...(streaming ? [{ role: 'assistant' as const, content: streaming + '▋' }] : []),
  ];

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <View>
          <Text className="text-lg font-bold text-slate-900">Ask AI</Text>
          <Text className="text-xs text-slate-400">
            {activeCommunity?.name ?? 'Your community'} assistant
          </Text>
        </View>
        {messages.length > 0 && (
          <TouchableOpacity onPress={clearHistory}>
            <Text className="text-sm text-slate-400">Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={88}
      >
        {allDisplayMessages.length === 0 ? (
          <ScrollView className="flex-1 px-4 pt-6" contentContainerStyle={{ alignItems: 'center' }}>
            <View className="w-16 h-16 rounded-3xl bg-primary/10 items-center justify-center mb-4">
              <Ionicons name="sparkles" size={32} color="#2563EB" />
            </View>
            <Text className="text-xl font-bold text-slate-900 mb-2 text-center">
              Community Assistant
            </Text>
            <Text className="text-slate-500 text-center mb-8">
              Ask me anything about {activeCommunity?.name ?? 'your community'}. I know about upcoming events,
              announcements, and recent activity.
            </Text>
            <Text className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4">
              Try asking
            </Text>
            <View className="w-full">
              {SUGGESTED_QUESTIONS.map((q) => (
                <TouchableOpacity
                  key={q}
                  onPress={() => sendMessage(q)}
                  disabled={loading}
                  className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 mb-2"
                >
                  <Text className="text-slate-700">{q}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        ) : (
          <FlatList
            ref={flatListRef}
            data={allDisplayMessages}
            keyExtractor={(_, i) => String(i)}
            renderItem={renderMessage}
            contentContainerStyle={{ paddingTop: 16, paddingBottom: 8 }}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          />
        )}

        {/* Input bar */}
        <View className="flex-row items-end px-4 py-3 border-t border-slate-100 bg-white">
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask about your neighborhood..."
            multiline
            maxLength={500}
            className="flex-1 bg-slate-50 rounded-2xl px-4 py-2.5 text-base text-slate-900 mr-2 max-h-24"
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!input.trim() || loading}
            className={`w-10 h-10 rounded-full items-center justify-center ${
              input.trim() && !loading ? 'bg-primary' : 'bg-slate-200'
            }`}
          >
            {loading
              ? <ActivityIndicator size="small" color={input.trim() ? 'white' : '#94A3B8'} />
              : <Ionicons name="send" size={18} color={input.trim() ? 'white' : '#94A3B8'} />
            }
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
