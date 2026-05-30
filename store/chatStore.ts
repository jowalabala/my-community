import { create } from 'zustand';

interface ChatState {
  lastReadAt: Record<string, string>; // channelId → ISO timestamp
  draftMessages: Record<string, string>; // channelId → draft text
  markChannelRead: (channelId: string) => void;
  setDraft: (channelId: string, text: string) => void;
  clearDraft: (channelId: string) => void;
  clear: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  lastReadAt: {},
  draftMessages: {},
  markChannelRead: (channelId) =>
    set((state) => ({
      lastReadAt: { ...state.lastReadAt, [channelId]: new Date().toISOString() },
    })),
  setDraft: (channelId, text) =>
    set((state) => ({
      draftMessages: { ...state.draftMessages, [channelId]: text },
    })),
  clearDraft: (channelId) =>
    set((state) => {
      const { [channelId]: _, ...rest } = state.draftMessages;
      return { draftMessages: rest };
    }),
  clear: () => set({ lastReadAt: {}, draftMessages: {} }),
}));
