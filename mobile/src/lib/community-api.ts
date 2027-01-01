
import { supabase } from './supabase';

const API_URL = 'https://utvl-edge-api.irraakfinance.workers.dev';

export type CommunityPostType =
  | 'discussion'
  | 'question'
  | 'idea'
  | 'announcement';

export interface CommunityPost {
  post_id: string;
  author_id: string;
  content: string;
  post_type: CommunityPostType;
  visibility: string;
  created_at: string;
  updated_at: string;
  comment_count: number;
  reaction_count: number;
  like_count: number;
  has_reacted: boolean;
  is_bookmarked: boolean;
}

export interface CommunityComment {
  comment_id: string;
  post_id: string;
  author_id: string;
  parent_comment_id: string | null;
  content: string;
  created_at: string;
  updated_at: string;
}

interface ApiErrorResponse {
  success: false;
  error?: string;
}

async function communityRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!supabase) {
    throw new Error('Supabase authentication is not configured.');
  }

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(`Authentication error: ${error.message}`);
  }

  const token = data.session?.access_token;

  const headers = new Headers(options.headers);

  headers.set('Accept', 'application/json');

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Unable to connect to the UT-VL Community server.');
  }

  let result: any;

  try {
    result = await response.json();
  } catch {
    throw new Error(`Invalid server response (${response.status}).`);
  }

  if (!response.ok || result.success !== true) {
    const failure = result as ApiErrorResponse;

    throw new Error(
      failure.error || `Community request failed (${response.status}).`,
    );
  }

  return result as T;
}

export async function getCommunityPosts(
  limit = 20,
  offset = 0,
) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  return communityRequest<{
    success: boolean;
    count: number;
    pagination: {
      limit: number;
      offset: number;
      hasMore: boolean;
      nextOffset: number | null;
    };
    posts: CommunityPost[];
  }>(`/api/community/posts?${params.toString()}`);
}

export async function createCommunityPost(
  content: string,
  postType: CommunityPostType,
) {
  return communityRequest<{
    success: boolean;
    post: CommunityPost;
  }>('/api/community/posts', {
    method: 'POST',
    body: JSON.stringify({
      content,
      post_type: postType,
    }),
  });
}

export async function getCommunityComments(
  postId: string,
  limit = 50,
  offset = 0,
) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  return communityRequest<{
    success: boolean;
    count: number;
    comments: CommunityComment[];
  }>(
    `/api/community/posts/${encodeURIComponent(postId)}/comments?${params}`,
  );
}

export async function createCommunityComment(
  postId: string,
  content: string,
  parentCommentId?: string,
) {
  return communityRequest<{
    success: boolean;
    comment: CommunityComment;
  }>(
    `/api/community/posts/${encodeURIComponent(postId)}/comments`,
    {
      method: 'POST',
      body: JSON.stringify({
        content,
        parent_comment_id: parentCommentId ?? null,
      }),
    },
  );
}

export async function addCommunityReaction(
  postId: string,
  reactionType: 'like' | 'insightful' | 'helpful' | 'celebrate' = 'like',
) {
  return communityRequest<{
    success: boolean;
    reaction: {
      reaction_id: string;
      post_id: string;
      user_id: string;
      reaction_type: string;
    };
  }>(
    `/api/community/posts/${encodeURIComponent(postId)}/reactions`,
    {
      method: 'POST',
      body: JSON.stringify({
        reaction_type: reactionType,
      }),
    },
  );
}

export async function removeCommunityReaction(postId: string) {
  return communityRequest<{ success: boolean }>(
    `/api/community/posts/${encodeURIComponent(postId)}/reactions`,
    { method: 'DELETE' },
  );
}

export async function addCommunityBookmark(postId: string) {
  return communityRequest<{
    success: boolean;
    bookmarked: boolean;
  }>(
    `/api/community/posts/${encodeURIComponent(postId)}/bookmarks`,
    { method: 'POST' },
  );
}

export async function removeCommunityBookmark(postId: string) {
  return communityRequest<{
    success: boolean;
    bookmarked: boolean;
  }>(
    `/api/community/posts/${encodeURIComponent(postId)}/bookmarks`,
    { method: 'DELETE' },
  );
}
