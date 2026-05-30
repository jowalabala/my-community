import { supabase } from '../supabase';
import type { Post, Comment } from '@/types';

const POST_SELECT = `
  *,
  author:profiles!posts_author_id_fkey(*),
  liked_by_me:post_likes!left(user_id)
`;

export async function getPosts(
  communityId: string,
  page: number,
  pageSize = 20
): Promise<Post[]> {
  const from = page * pageSize;
  const to = from + pageSize - 1;

  const { data, error } = await supabase
    .from('posts')
    .select(POST_SELECT)
    .eq('community_id', communityId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;

  return (data ?? []).map((row: any) => ({
    ...row,
    liked_by_me: Array.isArray(row.liked_by_me) && row.liked_by_me.length > 0,
  }));
}

export async function getPost(postId: string, currentUserId: string): Promise<Post> {
  const { data, error } = await supabase
    .from('posts')
    .select(POST_SELECT)
    .eq('id', postId)
    .single();
  if (error) throw error;

  return {
    ...data,
    liked_by_me: Array.isArray(data.liked_by_me) &&
      data.liked_by_me.some((l: any) => l.user_id === currentUserId),
  };
}

export async function createPost(params: {
  community_id: string;
  author_id: string;
  content: string;
  image_urls?: string[];
}): Promise<Post> {
  const { data, error } = await supabase
    .from('posts')
    .insert({ ...params, image_urls: params.image_urls ?? [] })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePost(postId: string): Promise<void> {
  const { error } = await supabase.from('posts').delete().eq('id', postId);
  if (error) throw error;
}

export async function likePost(postId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('post_likes')
    .insert({ post_id: postId, user_id: userId });
  if (error && error.code !== '23505') throw error; // ignore duplicate
}

export async function unlikePost(postId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('post_likes')
    .delete()
    .eq('post_id', postId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function getComments(postId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('*, author:profiles(*)')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addComment(params: {
  post_id: string;
  author_id: string;
  content: string;
}): Promise<Comment> {
  const { data, error } = await supabase
    .from('comments')
    .insert(params)
    .select('*, author:profiles(*)')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteComment(commentId: string): Promise<void> {
  const { error } = await supabase.from('comments').delete().eq('id', commentId);
  if (error) throw error;
}
