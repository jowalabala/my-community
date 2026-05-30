export const QK = {
  posts: {
    list: (communityId: string) => ['posts', communityId, 'list'] as const,
    detail: (postId: string) => ['posts', postId, 'detail'] as const,
    comments: (postId: string) => ['posts', postId, 'comments'] as const,
    likes: (postId: string) => ['posts', postId, 'likes'] as const,
  },
  events: {
    list: (communityId: string) => ['events', communityId, 'list'] as const,
    detail: (eventId: string) => ['events', eventId, 'detail'] as const,
  },
  announcements: {
    list: (communityId: string) => ['announcements', communityId, 'list'] as const,
    detail: (id: string) => ['announcements', id, 'detail'] as const,
  },
  channels: {
    list: (communityId: string) => ['channels', communityId] as const,
  },
  messages: {
    list: (channelId: string) => ['messages', channelId] as const,
  },
  profile: (userId: string) => ['profile', userId] as const,
  communities: {
    joined: () => ['communities', 'joined'] as const,
    search: (query: string) => ['communities', 'search', query] as const,
    joinRequests: (communityId: string) => ['communities', communityId, 'joinRequests'] as const,
    members: (communityId: string) => ['communities', communityId, 'members'] as const,
  },
} as const;
