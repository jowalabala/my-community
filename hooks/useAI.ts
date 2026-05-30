import { useState, useEffect, useCallback } from 'react';
import { useCommunity } from './useCommunity';
import { useAuth } from './useAuth';
import { askCommunity, getConversationHistory, saveConversationHistory } from '@/lib/api/ai';
import type { AIMessage } from '@/types';

export function useAI() {
  const { activeCommunityId } = useCommunity();
  const { user } = useAuth();
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [streaming, setStreaming] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  useEffect(() => {
    if (!activeCommunityId || !user || historyLoaded) return;
    getConversationHistory(activeCommunityId, user.id)
      .then(setMessages)
      .finally(() => setHistoryLoaded(true));
  }, [activeCommunityId, user, historyLoaded]);

  const sendMessage = useCallback(async (question: string) => {
    if (!activeCommunityId || !user || loading) return;

    const userMessage: AIMessage = { role: 'user', content: question };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setLoading(true);
    setStreaming('');

    try {
      const stream = await askCommunity({
        question,
        communityId: activeCommunityId,
        history: messages,
      });

      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        // Parse SSE lines
        const lines = chunk.split('\n').filter((l) => l.startsWith('data: '));
        for (const line of lines) {
          const jsonStr = line.replace('data: ', '').trim();
          if (jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const text = parsed.delta?.text ?? parsed.choices?.[0]?.delta?.content ?? '';
            fullResponse += text;
            setStreaming(fullResponse);
          } catch {
            // partial chunk, continue
          }
        }
      }

      const assistantMessage: AIMessage = { role: 'assistant', content: fullResponse };
      const finalMessages = [...nextMessages, assistantMessage];
      setMessages(finalMessages);
      setStreaming('');
      await saveConversationHistory(activeCommunityId, user.id, finalMessages);
    } catch (err) {
      const errorMessage: AIMessage = {
        role: 'assistant',
        content: 'Sorry, I had trouble connecting. Please try again.',
      };
      setMessages([...nextMessages, errorMessage]);
      setStreaming('');
    } finally {
      setLoading(false);
    }
  }, [activeCommunityId, user, messages, loading]);

  const clearHistory = useCallback(async () => {
    if (!activeCommunityId || !user) return;
    setMessages([]);
    await saveConversationHistory(activeCommunityId, user.id, []);
  }, [activeCommunityId, user]);

  return { messages, streaming, loading, sendMessage, clearHistory };
}
