
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { supabase } from '../../lib/supabase';

const API = 'https://utvl-edge-api.irraakfinance.workers.dev';

type PostType = 'discussion' | 'question' | 'idea' | 'announcement';

interface Comment {
  id: string;
  author: string;
  content: string;
  time: string;
  replies: Comment[];
}

interface Post {
  id: string;
  author: string;
  initials: string;
  content: string;
  type: PostType;
  time: string;
  likes: number;
  comments: Comment[];
  liked: boolean;
  saved: boolean;
  authorId: string;
}

interface ApiPost {
  post_id: string;
  author_id: string;
  author_name: string;
  username?: string;
  utvl_id?: string;
  content: string;
  post_type: string;
  created_at: string;
  comment_count?: number;
  reaction_count?: number;
  like_count?: number;
  user_reaction?: string | null;
  is_bookmarked?: boolean;
}

interface ApiComment {
  comment_id: string;
  author_id: string;
  author_name: string;
  content: string;
  created_at: string;
  parent_comment_id?: string | null;
}

const TYPES: { id: PostType | 'all'; label: string }[] = [
  { id: 'all', label: 'All posts' },
  { id: 'discussion', label: 'Discussions' },
  { id: 'question', label: 'Questions' },
  { id: 'idea', label: 'Ideas' },
  { id: 'announcement', label: 'Announcements' },
];

const VALID_TYPES: PostType[] = [
  'discussion',
  'question',
  'idea',
  'announcement',
];

function displayTime(value?: string) {
  if (!value) return 'Recently';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString();
}

function mapPost(item: ApiPost): Post {
  const author = item.author_name || item.username || 'UT-VL Member';

  return {
    id: item.post_id,
    author,
    initials: author.trim().charAt(0).toUpperCase() || 'U',
    content: item.content,
    type: VALID_TYPES.includes(item.post_type as PostType)
      ? (item.post_type as PostType)
      : 'discussion',
    time: displayTime(item.created_at),
    likes: Number(item.like_count ?? item.reaction_count ?? 0),
    comments: [],
    liked: Boolean(item.user_reaction),
    saved: Boolean(item.is_bookmarked),
    authorId: item.author_id,
  };
}

async function getAccessToken() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  if (!data.session?.access_token) {
    throw new Error(
      'Your UT-VL session is unavailable. Sign in through the main UT-VL app.',
    );
  }

  return data.session.access_token;
}

async function apiRequest<T>(
  path: string,
  method = 'GET',
  body?: object,
  authenticated = false,
): Promise<T> {
  let token: string | null = null;

  if (authenticated) {
    token = await getAccessToken();
  }

  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(
      result.error || result.message || `Server error ${response.status}`,
    );
  }

  return result as T;
}

const typeLabel = (type: PostType) =>
  TYPES.find(item => item.id === type)?.label ?? 'Discussion';

export default function CommunityScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<PostType | 'all'>('all');
  const [selectedType, setSelectedType] =
    useState<PostType>('discussion');

  const [composerText, setComposerText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);

  const [optionsPostId, setOptionsPostId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [posting, setPosting] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const visiblePosts = useMemo(
    () =>
      filter === 'all'
        ? posts
        : posts.filter(post => post.type === filter),
    [posts, filter],
  );

  const selectedPost = posts.find(post => post.id === commentsPostId);
  const optionsPost = posts.find(post => post.id === optionsPostId);

  const loadPosts = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    try {
      const result = await apiRequest<{
        posts?: ApiPost[];
        data?: ApiPost[];
      }>('/api/community/posts?limit=50&offset=0');

      const items = result.posts ?? result.data ?? [];

      setPosts(items.map(mapPost));
    } catch (error) {
      Alert.alert(
        'Community unavailable',
        error instanceof Error ? error.message : 'Unable to load posts.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const publishPost = async () => {
    const content = composerText.trim();

    if (!content) {
      Alert.alert('Empty post', 'Write something before publishing.');
      return;
    }

    if (content.length > 10000) {
      Alert.alert('Post too long', 'Maximum length is 10,000 characters.');
      return;
    }

    setPosting(true);

    try {
      if (editingId) {
        await apiRequest(
          `/api/community/posts/${encodeURIComponent(editingId)}`,
          'PATCH',
          {
            content,
            post_type: selectedType,
          },
          true,
        );
      } else {
        await apiRequest(
          '/api/community/posts',
          'POST',
          {
            content,
            post_type: selectedType,
          },
          true,
        );
      }

      setComposerText('');
      setSelectedType('discussion');
      setEditingId(null);

      await loadPosts(true);
    } catch (error) {
      Alert.alert(
        'Unable to publish',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setPosting(false);
    }
  };

  const cancelEditing = () => {
    setEditingId(null);
    setComposerText('');
    setSelectedType('discussion');
  };

  const toggleLike = async (post: Post) => {
    setActionId(post.id);

    try {
      if (post.liked) {
        await apiRequest(
          `/api/community/posts/${encodeURIComponent(post.id)}/reactions`,
          'DELETE',
          undefined,
          true,
        );
      } else {
        await apiRequest(
          `/api/community/posts/${encodeURIComponent(post.id)}/reactions`,
          'POST',
          { reaction_type: 'like' },
          true,
        );
      }

      setPosts(previous =>
        previous.map(item =>
          item.id === post.id
            ? {
                ...item,
                liked: !post.liked,
                likes: Math.max(0, item.likes + (post.liked ? -1 : 1)),
              }
            : item,
        ),
      );
    } catch (error) {
      Alert.alert(
        'Reaction failed',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setActionId(null);
    }
  };

  const toggleSave = async (post: Post) => {
    setActionId(post.id);

    try {
      const method = post.saved ? 'DELETE' : 'POST';

      await apiRequest(
        `/api/community/posts/${encodeURIComponent(post.id)}/bookmarks`,
        method,
        undefined,
        true,
      );

      setPosts(previous =>
        previous.map(item =>
          item.id === post.id
            ? { ...item, saved: !post.saved }
            : item,
        ),
      );
    } catch (error) {
      Alert.alert(
        'Bookmark failed',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setActionId(null);
    }
  };

  const openComments = async (id: string) => {
    setCommentText('');
    setComments([]);
    setCommentsPostId(id);
    setCommentsLoading(true);

    try {
      const result = await apiRequest<{
        comments?: ApiComment[];
        data?: ApiComment[];
      }>(
        `/api/community/posts/${encodeURIComponent(id)}/comments?limit=100&offset=0`,
      );

      const items = result.comments ?? result.data ?? [];

      setComments(
        items.map(item => ({
          id: item.comment_id,
          author: item.author_name || 'UT-VL Member',
          content: item.content,
          time: displayTime(item.created_at),
          replies: [],
        })),
      );
    } catch (error) {
      Alert.alert(
        'Comments unavailable',
        error instanceof Error ? error.message : 'Unable to load comments.',
      );
    } finally {
      setCommentsLoading(false);
    }
  };

  const sendComment = async () => {
    const content = commentText.trim();

    if (!content || !commentsPostId) return;

    setPosting(true);

    try {
      await apiRequest(
        `/api/community/posts/${encodeURIComponent(commentsPostId)}/comments`,
        'POST',
        { content },
        true,
      );

      setCommentText('');
      await openComments(commentsPostId);
      await loadPosts(true);
    } catch (error) {
      Alert.alert(
        'Comment failed',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setPosting(false);
    }
  };

  const closeComments = () => {
    setCommentsPostId(null);
    setCommentText('');
    setComments([]);
  };

  const editPost = (post: Post) => {
    setComposerText(post.content);
    setSelectedType(post.type);
    setEditingId(post.id);
    setOptionsPostId(null);
    setFilter('all');
  };

  const deletePost = (id: string) => {
    Alert.alert('Delete post', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setActionId(id);

          try {
            await apiRequest(
              `/api/community/posts/${encodeURIComponent(id)}`,
              'DELETE',
              undefined,
              true,
            );

            setPosts(previous =>
              previous.filter(post => post.id !== id),
            );

            setOptionsPostId(null);

            if (editingId === id) cancelEditing();
          } catch (error) {
            Alert.alert(
              'Delete failed',
              error instanceof Error ? error.message : 'Please try again.',
            );
          } finally {
            setActionId(null);
          }
        },
      },
    ]);
  };

  const reportPost = () => {
    setOptionsPostId(null);
    Alert.alert(
      'Report',
      'The report endpoint is not currently available in the backend.',
    );
  };

  const renderPost = ({ item }: { item: Post }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.initials}</Text>
        </View>

        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>{item.author}</Text>
          <Text style={styles.postTime}>{item.time}</Text>
        </View>

        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>
            {typeLabel(item.type)}
          </Text>
        </View>

        <Pressable
          style={styles.moreButton}
          onPress={() => setOptionsPostId(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Options for ${item.author}'s post`}
          hitSlop={8}
        >
          <Text style={styles.moreText}>•••</Text>
        </Pressable>
      </View>

      <Text style={styles.postContent}>{item.content}</Text>

      <View style={styles.postStats}>
        <Text style={styles.statText}>{item.likes} likes</Text>
        <Text style={styles.statText}>
          {item.comments.length || 'View'} comments
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.actions}>
        <Pressable
          style={styles.actionButton}
          onPress={() => void toggleLike(item)}
          disabled={actionId === item.id}
        >
          <Text style={[styles.actionText, item.liked && styles.activeText]}>
            {item.liked ? '♥  Liked' : '♡  Like'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.actionButton}
          onPress={() => void openComments(item.id)}
        >
          <Text style={styles.actionText}>◯  Comment</Text>
        </Pressable>

        <Pressable
          style={styles.actionButton}
          onPress={() => void toggleSave(item)}
          disabled={actionId === item.id}
        >
          <Text style={[styles.actionText, item.saved && styles.activeText]}>
            {item.saved ? '◆  Saved' : '◇  Save'}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Community</Text>
          <Text style={styles.headerSubtitle}>
            Think together. Build together.
          </Text>
        </View>

        <View style={styles.headerMark}>
          <Text style={styles.headerMarkText}>UT-VL</Text>
        </View>
      </View>

      <FlatList
        data={visiblePosts}
        keyExtractor={item => item.id}
        renderItem={renderPost}
        refreshing={refreshing}
        onRefresh={() => void loadPosts(true)}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.feedContent}
        ListHeaderComponent={
          <View>
            <View style={styles.intro}>
              <Text style={styles.introTitle}>
                Ideas become possibilities.
              </Text>

              <Text style={styles.introDescription}>
                Learn together, ask questions, share progress and
                turn meaningful ideas into real work.
              </Text>
            </View>

            <View style={styles.composer}>
              <View style={styles.composerHeader}>
                <Text style={styles.sectionTitle}>
                  {editingId ? 'Edit your post' : 'Create a post'}
                </Text>

                {editingId && (
                  <Pressable onPress={cancelEditing}>
                    <Text style={styles.cancelText}>Cancel edit</Text>
                  </Pressable>
                )}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.typeSelector}
              >
                {TYPES.filter(item => item.id !== 'all').map(type => (
                  <Pressable
                    key={type.id}
                    onPress={() => setSelectedType(type.id as PostType)}
                    style={[
                      styles.typeOption,
                      selectedType === type.id && styles.selectedType,
                    ]}
                  >
                    <Text
                      style={[
                        styles.typeOptionText,
                        selectedType === type.id && styles.selectedTypeText,
                      ]}
                    >
                      {type.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <TextInput
                value={composerText}
                onChangeText={setComposerText}
                placeholder="Share an idea, question or discovery..."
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
                  onPress={() => void publishPost()}
                  disabled={!composerText.trim() || posting}
                  style={[
                    styles.publishButton,
                    (!composerText.trim() || posting) && styles.disabledButton,
                  ]}
                >
                  {posting ? (
                    <ActivityIndicator color="#000000" />
                  ) : (
                    <Text style={styles.publishText}>
                      {editingId ? 'Save changes' : 'Publish'}
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>

            <View style={styles.feedHeading}>
              <View>
                <Text style={styles.sectionTitle}>
                  Explore the community
                </Text>
                <Text style={styles.feedSubtitle}>
                  {visiblePosts.length} posts
                </Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterList}
            >
              {TYPES.map(type => (
                <Pressable
                  key={type.id}
                  onPress={() => setFilter(type.id)}
                  style={[
                    styles.filterOption,
                    filter === type.id && styles.activeFilter,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      filter === type.id && styles.activeFilterText,
                    ]}
                  >
                    {type.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color="#FFFFFF" style={{ marginTop: 35 }} />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Nothing here yet.</Text>
              <Text style={styles.emptyDescription}>
                Start a discussion or choose another category.
              </Text>
            </View>
          )
        }
        ListFooterComponent={<View style={{ height: 30 }} />}
      />

      <Modal
        visible={commentsPostId !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeComments}
      >
        <SafeAreaView style={styles.modalContainer}>
          <KeyboardAvoidingView
            style={styles.modalContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Comments</Text>
              <Pressable onPress={closeComments}>
                <Text style={styles.closeText}>Close</Text>
              </Pressable>
            </View>

            <ScrollView
              style={styles.commentsList}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.commentsContent}
            >
              {commentsLoading ? (
                <ActivityIndicator color="#FFFFFF" style={{ marginTop: 30 }} />
              ) : comments.length ? (
                comments.map(comment => (
                  <View key={comment.id} style={styles.commentCard}>
                    <View style={styles.commentAvatar}>
                      <Text style={styles.avatarText}>
                        {comment.author.charAt(0).toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.commentBody}>
                      <Text style={styles.commentAuthor}>
                        {comment.author}
                      </Text>
                      <Text style={styles.commentContent}>
                        {comment.content}
                      </Text>
                      <Text style={styles.commentDate}>
                        {comment.time}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>Start a conversation.</Text>
                  <Text style={styles.emptyDescription}>
                    Be the first to comment on this post.
                  </Text>
                </View>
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
                onPress={() => void sendComment()}
                disabled={!commentText.trim() || posting}
                style={[
                  styles.sendButton,
                  (!commentText.trim() || posting) && styles.disabledButton,
                ]}
              >
                <Text style={styles.publishText}>Send</Text>
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      <Modal
        visible={optionsPostId !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setOptionsPostId(null)}
      >
        <Pressable
          style={styles.overlay}
          onPress={() => setOptionsPostId(null)}
        >
          <Pressable style={styles.optionsSheet} onPress={() => {}}>
            <Text style={styles.optionsTitle}>Post options</Text>

            {optionsPost?.authorId && (
              <>
                <Pressable
                  style={styles.optionRow}
                  onPress={() =>
                    optionsPost && editPost(optionsPost)
                  }
                >
                  <Text style={styles.optionText}>Edit post</Text>
                </Pressable>

                <Pressable
                  style={styles.optionRow}
                  onPress={() =>
                    optionsPost && deletePost(optionsPost.id)
                  }
                >
                  <Text style={styles.deleteText}>Delete post</Text>
                </Pressable>
              </>
            )}

            <Pressable style={styles.optionRow} onPress={reportPost}>
              <Text style={styles.optionText}>Report post</Text>
            </Pressable>

            <Pressable
              style={styles.optionRow}
              onPress={() => setOptionsPostId(null)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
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
  headerTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  headerSubtitle: { color: '#929292', fontSize: 12, marginTop: 3 },
  headerMark: {
    backgroundColor: '#171717',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
  },
  headerMarkText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  feedContent: { paddingHorizontal: 15, paddingBottom: 20 },
  intro: { paddingTop: 23, paddingBottom: 19 },
  introTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  introDescription: {
    color: '#929292',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
  },
  composer: {
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#252525',
    borderRadius: 16,
    padding: 15,
  },
  composerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  cancelText: { color: '#AAAAAA', fontSize: 12, fontWeight: '600' },
  typeSelector: { gap: 8, paddingVertical: 14 },
  typeOption: {
    borderWidth: 1,
    borderColor: '#303030',
    backgroundColor: '#171717',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  selectedType: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  typeOptionText: { color: '#B0B0B0', fontSize: 11, fontWeight: '600' },
  selectedTypeText: { color: '#000000' },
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
  characterCount: { color: '#777777', fontSize: 11 },
  publishButton: {
    backgroundColor: '#FFFFFF',
    minWidth: 90,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 19,
    paddingVertical: 11,
    borderRadius: 22,
  },
  publishText: { color: '#000000', fontSize: 13, fontWeight: '800' },
  disabledButton: { opacity: 0.4 },
  feedHeading: { marginTop: 27, marginBottom: 13 },
  feedSubtitle: { color: '#777777', fontSize: 11, marginTop: 5 },
  filterList: { gap: 8, paddingBottom: 16 },
  filterOption: {
    borderWidth: 1,
    borderColor: '#292929',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
  },
  activeFilter: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  filterText: { color: '#999999', fontSize: 11, fontWeight: '600' },
  activeFilterText: { color: '#000000' },
  postCard: {
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#252525',
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
  },
  postHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 39,
    height: 39,
    borderRadius: 22,
    backgroundColor: '#292929',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  authorInfo: { flex: 1, marginLeft: 10 },
  authorName: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  postTime: { color: '#777777', fontSize: 11, marginTop: 4 },
  typeBadge: {
    backgroundColor: '#202020',
    borderRadius: 15,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  typeBadgeText: { color: '#BBBBBB', fontSize: 9, fontWeight: '600' },
  moreButton: { paddingHorizontal: 9, paddingVertical: 5 },
  moreText: { color: '#AAAAAA', fontSize: 17 },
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
  statText: { color: '#858585', fontSize: 11 },
  divider: { height: 1, backgroundColor: '#292929' },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 13,
  },
  actionButton: { paddingVertical: 5, paddingHorizontal: 3 },
  actionText: { color: '#A0A0A0', fontSize: 12, fontWeight: '600' },
  activeText: { color: '#FFFFFF' },
  emptyState: {
    paddingVertical: 45,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  emptyDescription: {
    color: '#888888',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 9,
  },
  modalContainer: { flex: 1, backgroundColor: '#000000' },
  modalHeader: {
    height: 60,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '700' },
  closeText: { color: '#CCCCCC', fontSize: 14 },
  commentsList: { flex: 1, paddingHorizontal: 16 },
  commentsContent: { flexGrow: 1 },
  commentCard: {
    flexDirection: 'row',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#222222',
  },
  commentAvatar: {
    width: 34,
    height: 34,
    borderRadius: 18,
    backgroundColor: '#292929',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentBody: { flex: 1, marginLeft: 10 },
  commentAuthor: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  commentContent: {
    color: '#D0D0D0',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },
  commentDate: { color: '#777777', fontSize: 10, marginTop: 7 },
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
  sendButton: {
    height: 43,
    minWidth: 65,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  optionsSheet: {
    backgroundColor: '#151515',
    padding: 20,
    paddingBottom: 35,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  optionsTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  optionRow: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#292929',
  },
  optionText: { color: '#FFFFFF', fontSize: 14 },
  deleteText: { color: '#FFFFFF', fontSize: 14 },
});
