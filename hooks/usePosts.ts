import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QK } from '@/constants/queryKeys';
import * as postsApi from '@/lib/api/posts';
import { useAuth } from './useAuth';

const PAGE_SIZE = 20;

export function usePosts(communityId: string) {
  return useInfiniteQuery({
    queryKey: QK.posts.list(communityId),
    queryFn: ({ pageParam = 0 }) => postsApi.getPosts(communityId, pageParam, PAGE_SIZE),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAGE_SIZE ? allPages.length : undefined,
    initialPageParam: 0,
    enabled: !!communityId,
  });
}

export function usePost(postId: string) {
  const { user } = useAuth();
  return useInfiniteQuery({
    queryKey: QK.posts.detail(postId),
    queryFn: () => postsApi.getPost(postId, user?.id ?? ''),
    initialPageParam: 0,
    getNextPageParam: () => undefined,
    enabled: !!postId && !!user,
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postsApi.createPost,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QK.posts.list(vars.community_id) });
    },
  });
}

export function useLikePost() {
  const qc = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: ({ postId, liked }: { postId: string; communityId: string; liked: boolean }) =>
      liked
        ? postsApi.unlikePost(postId, user!.id)
        : postsApi.likePost(postId, user!.id),
    onMutate: async ({ postId, communityId, liked }) => {
      await qc.cancelQueries({ queryKey: QK.posts.list(communityId) });
      const previous = qc.getQueryData(QK.posts.list(communityId));
      qc.setQueryData(QK.posts.list(communityId), (old: any) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page: any[]) =>
            page.map((p) =>
              p.id === postId
                ? { ...p, liked_by_me: !liked, like_count: p.like_count + (liked ? -1 : 1) }
                : p
            )
          ),
        };
      });
      return { previous };
    },
    onError: (_err, { communityId }, ctx) => {
      if (ctx?.previous) qc.setQueryData(QK.posts.list(communityId), ctx.previous);
    },
  });
}

export function useComments(postId: string) {
  const qc = useQueryClient();
  const { user } = useAuth();

  const query = useInfiniteQuery({
    queryKey: QK.posts.comments(postId),
    queryFn: () => postsApi.getComments(postId),
    initialPageParam: 0,
    getNextPageParam: () => undefined,
    enabled: !!postId,
  });

  const add = useMutation({
    mutationFn: (content: string) =>
      postsApi.addComment({ post_id: postId, author_id: user!.id, content }),
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.posts.comments(postId) }),
  });

  return { ...query, add };
}
