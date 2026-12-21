
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { supabase } from '../../../lib/supabase';

const API_BASE =
  'https://utvl-edge-api.irraakfinance.workers.dev';

const POST_TYPES = [
  { id: 'discussion', label: 'Discussion' },
  { id: 'question', label: 'Question' },
  { id: 'idea', label: 'Idea' },
  { id: 'announcement', label: 'Announcement' },
] as const;

type PostType = 'discussion' | 'question' | 'idea' | 'announcement';

interface CommunityPost {
  post_id: string;
  author_id: string;
  content: string;
  post_type: PostType;
  visibility: string;
  created_at: string;
  updated_at: string;
  comment_count: number;
  reaction_count: number;
  like_count: number;
  has_reacted: boolean;
  is_bookmarked: boolean;
}

interface CommunityComment {
  comment_id: string;
  post_id: string;
  author_id: string;
  parent_comment_id: string | null;
  content: string;
  created_at: string;
  updated_at: string;
}

interface ApiResponse<T> {
  success: boolean;
  error?: string;
  [key: string]: any;
}

async function getAccessToken(): Promise<string | null> {
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  return data.session?.access_token ?? null;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  authenticated = false
): Promise<ApiResponse<T>> {
  const token = authenticated ? await getAccessToken() : null;

  if (authenticated && !token) {
    throw new Error('Please sign in to continue.');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  let result: ApiResponse<T>;

  try {
    result = await response.json();
  } catch {
    throw new Error('The server returned an invalid response.');
  }

  if (!response.ok || !result.success) {
    throw new Error(result.error || `Request failed (${response.status}).`);
  }

  return result;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return date.toLocaleDateString();
}

function getTypeLabel(type: PostType): string {
  return POST_TYPES.find(item => item.id === type)?.label ?? 'Discussion';
}

export default function CommunityScreen() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [selectedType, setSelectedType] =
    useState<PostType>('discussion');

  const [composerText, setComposerText] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [posting, setPosting] = useState(false);
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const [commentsVisible, setCommentsVisible] = useState(false);
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commenting, setCommenting] = useState(false);

  const [nextOffset, setNextOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadPosts = useCallback(async (reset = false) => {
    if (!reset && (!hasMore || loadingMore)) return;

    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const offset = reset ? 0 : nextOffset;

      const result = await apiRequest<CommunityPost[]>(
        `/api/community/posts?limit=20&offset=${offset}`
      );

      const newPosts = result.posts ?? [];

      setPosts(previous => {
        if (reset) return newPosts;

        const existingIds = new Set(previous.map(post => post.post_id));
        return [
          ...previous,
          ...newPosts.filter(post => !existingIds.has(post.post_id)),
        ];
      });

      const pagination = result.pagination;

      setNextOffset(pagination?.nextOffset ?? offset + newPosts.length);
      setHasMore(pagination?.hasMore ?? newPosts.length === 20);
    } catch (error) {
      Alert.alert(
        'Community unavailable',
        error instanceof Error ? error.message : 'Unable to load posts.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, nextOffset]);

  useEffect(() => {
    loadPosts(true);

    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserId(data.user?.id ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setCurrentUserId(session?.user?.id ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const refresh = () => {
    setRefreshing(true);
    setHasMore(true);
    setNextOffset(0);
    loadPosts(true);
  };

  const createPost = async () => {
    const content = composerText.trim();

    if (!content) {
      Alert.alert('Empty post', 'Write something before publishing.');
      return;
    }

    if (content.length > 10000) {
      Alert.alert('Post too long', 'Maximum post length is 10,000 characters.');
      return;
    }

    if (!supabase || !currentUserId) {
      Alert.alert('Sign in required', 'Sign in to publish a community post.');
      return;
    }

    try {
      setPosting(true);

      await apiRequest<CommunityPost>(
        '/api/community/posts',
        {
          method: 'POST',
          body: JSON.stringify({
            content,
            post_type: selectedType,
          }),
        },
        true
      );

      setComposerText('');
      setSelectedType('discussion');

      setHasMore(true);
      setNextOffset(0);
      await loadPosts(true);

    } catch (error) {
      Alert.alert(
        'Could not publish',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setPosting(false);
    }
  };

  const toggleReaction = async (post: CommunityPost) => {
    if (!currentUserId) {
      Alert.alert('Sign in required', 'Sign in to react to posts.');
      return;
    }

    const actionKey = `reaction-${post.post_id}`;
    if (activeAction) return;

    setActiveAction(actionKey);

    setPosts(previous => previous.map(item =>
      item.post_id === post.post_id
        ? {
            ...item,
            has_reacted: !item.has_reacted,
            reaction_count: Math.max(
              0,
              item.reaction_count + (item.has_reacted ? -1 : 1)
            ),
            like_count: Math.max(
              0,
              item.like_count + (item.has_reacted ? -1 : 1)
            ),
          }
        : item
    ));

    try {
      await apiRequest(
        `/api/community/posts/${post.post_id}/reactions`,
        {
          method: post.has_reacted ? 'DELETE' : 'POST',
          ...(post.has_reacted
            ? {}
            : {
                body: JSON.stringify({ reaction_type: 'like' }),
              }),
        },
        true
      );
    } catch (error) {
      await loadPosts(true);
      Alert.alert(
        'Reaction failed',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setActiveAction(null);
    }
  };

  const toggleBookmark = async (post: CommunityPost) => {
    if (!currentUserId) {
      Alert.alert('Sign in required', 'Sign in to save posts.');
      return;
    }

    const actionKey = `bookmark-${post.post_id}`;
    if (activeAction) return;

    setActiveAction(actionKey);

    setPosts(previous => previous.map(item =>
      item.post_id === post.post_id
        ? { ...item, is_bookmarked: !item.is_bookmarked }
        : item
    ));

    try {
      await apiRequest(
        `/api/community/posts/${post.post_id}/bookmarks`,
        {
          method: post.is_bookmarked ? 'DELETE' : 'POST',
        },
        true
      );
    } catch (error) {
      await loadPosts(true);
      Alert.alert(
        'Bookmark failed',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setActiveAction(null);
    }
  };

  const openComments = async (post: CommunityPost) => {
    setSelectedPost(post);
    setComments([]);
    setCommentText('');
    setCommentsVisible(true);
    setCommentsLoading(true);

    try {
      const result = await apiRequest<CommunityComment[]>(
        `/api/community/posts/${post.post_id}/comments?limit=50&offset=0`
      );

      setComments(result.comments ?? []);
    } catch (error) {
      Alert.alert(
        'Comments unavailable',
        error instanceof Error ? error.message : 'Unable to load comments.'
      );
    } finally {
      setCommentsLoading(false);
    }
  };

  const submitComment = async () => {
    if (!selectedPost || !commentText.trim()) return;

    if (!currentUserId) {
      Alert.alert('Sign in required', 'Sign in to comment.');
      return;
    }

    if (commentText.trim().length > 5000) {
      Alert.alert('Comment too long', 'Maximum comment length is 5,000 characters.');
      return;
    }

    try {
      setCommenting(true);

      const result = await apiRequest<CommunityComment>(
        `/api/community/posts/${selectedPost.post_id}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({
            content: commentText.trim(),
            parent_comment_id: null,
          }),
        },
        true
      );

      if (result.comment) {
        setComments(previous => [...previous, result.comment!]);

        setPosts(previous => previous.map(post =>
          post.post_id === selectedPost.post_id
            ? { ...post, comment_count: post.comment_count + 1 }
            : post
        ));
      }

      setCommentText('');
    } catch (error) {
      Alert.alert(
        'Comment failed',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setCommenting(false);
    }
  };

  const renderPost = ({ item }: { item: CommunityPost }) => {
    const ownPost = currentUserId === item.author_id;

    return (
      <View style={styles.postCard}>
        <View style={styles.postHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>U</Text>
          </View>

          <View style={styles.authorInfo}>
            <Text style={styles.authorName}>
              {ownPost ? 'You' : `Member ${item.author_id.slice(0, 6)}`}
            </Text>
            <Text style={styles.postDate}>
              {formatDate(item.created_at)}
            </Text>
          </View>

          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>
              {getTypeLabel(item.post_type)}
            </Text>
          </View>
        </View>

        <Text style={styles.postContent}>{item.content}</Text>

        <View style={styles.postStats}>
          <Text style={styles.statText}>
            {item.reaction_count} reactions
          </Text>
          <Text style={styles.statText}>
            {item.comment_count} comments
          </Text>
        </View>

        <View style={styles.actionDivider} />

        <View style={styles.postActions}>
          <Pressable
            style={styles.actionButton}
            onPress={() => toggleReaction(item)}
            disabled={activeAction !== null}
          >
            <Text style={[
              styles.actionText,
              item.has_reacted && styles.activeActionText,
            ]}>
              {item.has_reacted ? '♥  Liked' : '♡  Like'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={() => openComments(item)}
          >
            <Text style={styles.actionText}>◯  Comment</Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={() => toggleBookmark(item)}
            disabled={activeAction !== null}
          >
            <Text style={[
              styles.actionText,
              item.is_bookmarked && styles.activeActionText,
            ]}>
              {item.is_bookmarked ? '◆  Saved' : '◇  Save'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Community</Text>
          <Text style={styles.headerSubtitle}>
            Think together. Build together.
          </Text>
        </View>

        <View style={styles.headerIndicator}>
          <View style={styles.onlineDot} />
          <Text style={styles.headerIndicatorText}>Community</Text>
        </View>
      </View>

      <FlatList
        data={posts}
        keyExtractor={item => item.post_id}
        renderItem={renderPost}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feedContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor="#FFFFFF"
          />
        }
        onEndReached={() => {
          if (hasMore && !loading && !loadingMore) {
            loadPosts(false);
          }
        }}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <View>
            <View style={styles.intro}>
              <Text style={styles.introTitle}>
                A space for ideas and progress.
              </Text>
              <Text style={styles.introDescription}>
                Share what you're learning, ask questions and exchange ideas
                with the community.
              </Text>
            </View>

            <View style={styles.composer}>
              <Text style={styles.composerTitle}>Create a post</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.typeSelector}
              >
                {POST_TYPES.map(type => (
                  <Pressable
                    key={type.id}
                    onPress={() => setSelectedType(type.id)}
                    style={[
                      styles.typeOption,
                      selectedType === type.id && styles.selectedTypeOption,
                    ]}
                  >
                    <Text style={[
                      styles.typeOptionText,
                      selectedType === type.id && styles.selectedTypeText,
                    ]}>
                      {type.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <TextInput
                value={composerText}
                onChangeText={setComposerText}
                placeholder="What's on your mind?"
                placeholderTextColor="#777777"
                multiline
                maxLength={10000}
                textAlignVertical="top"
                style={styles.composerInput}
              />

              <View style={styles.composerFooter}>
                <Text style={styles.characterCount}>
                  {composerText.length}/10000
                </Text>

                <Pressable
                  style={[
                    styles.publishButton,
                    (!composerText.trim() || posting) && styles.disabledButton,
                  ]}
                  onPress={createPost}
                  disabled={!composerText.trim() || posting}
                >
                  {posting ? (
                    <ActivityIndicator color="#000000" size="small" />
                  ) : (
                    <Text style={styles.publishButtonText}>Publish</Text>
                  )}
                </Pressable>
              </View>
            </View>

            <View style={styles.feedHeading}>
              <Text style={styles.feedTitle}>Latest discussions</Text>
              <Text style={styles.feedSubtitle}>
                {posts.length} posts loaded
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              color="#FFFFFF"
              size="large"
              style={styles.loader}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>It's quiet here.</Text>
              <Text style={styles.emptyDescription}>
                Start the first discussion and give the community something
                valuable to explore.
              </Text>
            </View>
          )
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              color="#FFFFFF"
              style={styles.footerLoader}
            />
          ) : (
            <View style={styles.bottomSpace} />
          )
        }
      />

      <Modal
        visible={commentsVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCommentsVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <KeyboardAvoidingView
            style={styles.modalContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Comments</Text>
              <Pressable onPress={() => setCommentsVisible(false)}>
                <Text style={styles.closeButton}>Close</Text>
              </Pressable>
            </View>

            <ScrollView
              style={styles.commentsList}
              keyboardShouldPersistTaps="handled"
            >
              {commentsLoading ? (
                <ActivityIndicator color="#FFFFFF" style={styles.loader} />
              ) : comments.length === 0 ? (
                <Text style={styles.noComments}>
                  No comments yet. Start the conversation.
                </Text>
              ) : (
                comments.map(comment => (
                  <View key={comment.comment_id} style={styles.commentCard}>
                    <Text style={styles.commentAuthor}>
                      {comment.author_id === currentUserId
                        ? 'You'
                        : `Member ${comment.author_id.slice(0, 6)}`}
                    </Text>
                    <Text style={styles.commentContent}>
                      {comment.content}
                    </Text>
                    <Text style={styles.commentDate}>
                      {formatDate(comment.created_at)}
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>

            <View style={styles.commentComposer}>
              <TextInput
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Write a comment..."
                placeholderTextColor="#777777"
                multiline
                maxLength={5000}
                style={styles.commentInput}
              />

              <Pressable
                style={[
                  styles.commentSendButton,
                  (!commentText.trim() || commenting) && styles.disabledButton,
                ]}
                onPress={submitComment}
                disabled={!commentText.trim() || commenting}
              >
                {commenting ? (
                  <ActivityIndicator color="#000000" size="small" />
                ) : (
                  <Text style={styles.publishButtonText}>Send</Text>
                )}
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    minHeight: 76,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#202020',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#929292',
    fontSize: 12,
    marginTop: 3,
  },
  headerIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#151515',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  headerIndicatorText: {
    color: '#CCCCCC',
    fontSize: 11,
    fontWeight: '600',
  },
  feedContent: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  intro: {
    paddingTop: 22,
    paddingBottom: 18,
  },
  introTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },
  introDescription: {
    color: '#929292',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  composer: {
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#252525',
    borderRadius: 16,
    padding: 15,
  },
  composerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 13,
  },
  typeSelector: {
    gap: 8,
    paddingBottom: 12,
  },
  typeOption: {
    borderWidth: 1,
    borderColor: '#303030',
    backgroundColor: '#171717',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  selectedTypeOption: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  typeOptionText: {
    color: '#B0B0B0',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedTypeText: {
    color: '#000000',
  },
  composerInput: {
    minHeight: 105,
    maxHeight: 220,
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 21,
    padding: 12,
    backgroundColor: '#080808',
    borderWidth: 1,
    borderColor: '#252525',
    borderRadius: 10,
  },
  composerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 13,
  },
  characterCount: {
    color: '#777777',
    fontSize: 11,
  },
  publishButton: {
    backgroundColor: '#FFFFFF',
    minWidth: 90,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 19,
    paddingVertical: 11,
    borderRadius: 22,
  },
  publishButtonText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.4,
  },
  feedHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 27,
    marginBottom: 13,
  },
  feedTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  feedSubtitle: {
    color: '#777777',
    fontSize: 11,
  },
  postCard: {
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#252525',
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 39,
    height: 39,
    borderRadius: 22,
    backgroundColor: '#292929',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  authorInfo: {
    flex: 1,
    marginLeft: 10,
  },
  authorName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  postDate: {
    color: '#777777',
    fontSize: 11,
    marginTop: 4,
  },
  typeBadge: {
    backgroundColor: '#202020',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  typeBadgeText: {
    color: '#BBBBBB',
    fontSize: 10,
    fontWeight: '600',
  },
  postContent: {
    color: '#E5E5E5',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 17,
    marginBottom: 16,
  },
  postStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  statText: {
    color: '#858585',
    fontSize: 11,
  },
  actionDivider: {
    height: 1,
    backgroundColor: '#292929',
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 13,
  },
  actionButton: {
    paddingVertical: 5,
    paddingHorizontal: 3,
  },
  actionText: {
    color: '#A0A0A0',
    fontSize: 12,
    fontWeight: '600',
  },
  activeActionText: {
    color: '#FFFFFF',
  },
  loader: {
    marginTop: 40,
    marginBottom: 40,
  },
  emptyState: {
    paddingVertical: 45,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  emptyDescription: {
    color: '#888888',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 9,
  },
  footerLoader: {
    paddingVertical: 20,
  },
  bottomSpace: {
    height: 25,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  modalHeader: {
    height: 60,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },
  closeButton: {
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '600',
  },
  commentsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  noComments: {
    color: '#888888',
    textAlign: 'center',
    marginTop: 50,
    fontSize: 14,
  },
  commentCard: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#222222',
  },
  commentAuthor: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  commentContent: {
    color: '#D0D0D0',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },
  commentDate: {
    color: '#777777',
    fontSize: 10,
    marginTop: 7,
  },
  commentComposer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 13,
    borderTopWidth: 1,
    borderTopColor: '#252525',
    gap: 10,
  },
  commentInput: {
    flex: 1,
    minHeight: 45,
    maxHeight: 110,
    backgroundColor: '#151515',
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    color: '#FFFFFF',
    fontSize: 13,
  },
  commentSendButton: {
    height: 43,
    minWidth: 65,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
});
