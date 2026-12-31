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
import { supabase } from '@/lib/supabase';

type PostType = 'discussion' | 'question' | 'idea' | 'announcement';
type FilterType = PostType | 'all';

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
  authorId: string;
  content: string;
  type: PostType;
  time: string;
  likes: number;
  commentsCount: number;
  comments: Comment[];
  liked: boolean;
  saved: boolean;
}

const API_BASE = 'https://utvl-edge-api.irraakfinance.workers.dev';
const TYPES: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All posts' },
  { id: 'discussion', label: 'Discussions' },
  { id: 'question', label: 'Questions' },
  { id: 'idea', label: 'Ideas' },
  { id: 'announcement', label: 'Announcements' },
];

function formatTime(value?: string): string {
  if (!value) return 'Recently';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString();
}

function mapPost(row: any): Post {
  const authorId = String(row.author_id ?? '');
  const author = row.display_name || row.username || 'UT-VL Member';
  return {
    id: String(row.post_id ?? row.id),
    author,
    initials: String(author).trim().slice(0, 1).toUpperCase() || 'U',
    authorId,
    content: String(row.content ?? ''),
    type: (row.post_type ?? row.type ?? 'discussion') as PostType,
    time: formatTime(row.created_at),
    likes: Number(row.like_count ?? row.reaction_count ?? 0),
    commentsCount: Number(row.comment_count ?? 0),
    comments: [],
    liked: Boolean(row.has_reacted),
    saved: Boolean(row.is_bookmarked),
  };
}

function mapComment(row: any): Comment {
  return {
    id: String(row.comment_id ?? row.id),
    author: row.display_name || row.username || 'UT-VL Member',
    content: String(row.content ?? ''),
    time: formatTime(row.created_at),
    replies: [],
  };
}

async function accessToken(required: boolean): Promise<string | null> {
  if (!supabase) {
    if (required) throw new Error('Sign in is unavailable because Supabase is not configured.');
    return null;
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const token = data.session?.access_token ?? null;
  if (required && !token) throw new Error('Please sign in to perform this action.');
  return token;
}

async function api<T>(
  path: string,
  options: RequestInit = {},
  authenticated = false,
): Promise<T> {
  const token = await accessToken(authenticated);
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload?.success === false) {
    throw new Error(payload?.error || payload?.message || `Community request failed (${response.status}).`);
  }
  return payload as T;
}

const typeLabel = (type: PostType) =>
  TYPES.find(item => item.id === type)?.label ?? 'Discussion';

export default function CommunityScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedType, setSelectedType] = useState<PostType>('discussion');
  const [composerText, setComposerText] = useState('');
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [optionsPostId, setOptionsPostId] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [commentPosting, setCommentPosting] = useState(false);
  const [busyPostIds, setBusyPostIds] = useState<string[]>([]);

  const loadPosts = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const result = await api<any>('/api/community/posts?limit=50&offset=0');
      const rows = Array.isArray(result.posts) ? result.posts : [];
      setPosts(rows.map(mapPost));
    } catch (error) {
      Alert.alert('Community unavailable', error instanceof Error ? error.message : 'Could not load community posts.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const visiblePosts = useMemo(
    () => filter === 'all' ? posts : posts.filter(post => post.type === filter),
    [posts, filter],
  );
  const selectedPost = posts.find(post => post.id === commentsPostId);
  const optionsPost = posts.find(post => post.id === optionsPostId);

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
      await api('/api/community/posts', {
        method: 'POST',
        body: JSON.stringify({ content, post_type: selectedType }),
      }, true);
      setComposerText('');
      setSelectedType('discussion');
      await loadPosts(true);
      Alert.alert('Published', 'Your post is now in the UT-VL Community.');
    } catch (error) {
      Alert.alert('Could not publish', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setPosting(false);
    }
  };

  const toggleLike = async (post: Post) => {
    if (busyPostIds.includes(post.id)) return;
    setBusyPostIds(current => [...current, post.id]);
    try {
      if (post.liked) {
        await api(`/api/community/posts/${post.id}/reactions`, {
          method: 'DELETE',
          body: JSON.stringify({ reaction_type: 'like' }),
        }, true);
      } else {
        await api(`/api/community/posts/${post.id}/reactions`, {
          method: 'POST',
          body: JSON.stringify({ reaction_type: 'like' }),
        }, true);
      }
      setPosts(current => current.map(item => item.id === post.id
        ? { ...item, liked: !post.liked, likes: Math.max(0, item.likes + (post.liked ? -1 : 1)) }
        : item));
    } catch (error) {
      Alert.alert('Reaction failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setBusyPostIds(current => current.filter(id => id !== post.id));
    }
  };

  const toggleSave = async (post: Post) => {
    if (busyPostIds.includes(post.id)) return;
    setBusyPostIds(current => [...current, post.id]);
    try {
      await api(`/api/community/posts/${post.id}/bookmarks`, {
        method: post.saved ? 'DELETE' : 'POST',
      }, true);
      setPosts(current => current.map(item => item.id === post.id
        ? { ...item, saved: !post.saved }
        : item));
    } catch (error) {
      Alert.alert('Bookmark failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setBusyPostIds(current => current.filter(id => id !== post.id));
    }
  };

  const openComments = async (id: string) => {
    setCommentText('');
    setCommentsPostId(id);
    try {
      const result = await api<any>(`/api/community/posts/${id}/comments`);
      const rows = Array.isArray(result.comments) ? result.comments : [];
      const comments = rows.map(mapComment);
      setPosts(current => current.map(post => post.id === id
        ? { ...post, comments, commentsCount: Math.max(post.commentsCount, comments.length) }
        : post));
    } catch (error) {
      Alert.alert('Comments unavailable', error instanceof Error ? error.message : 'Could not load comments.');
    }
  };

  const sendComment = async () => {
    const content = commentText.trim();
    if (!content || !commentsPostId || commentPosting) return;
    setCommentPosting(true);
    try {
      await api(`/api/community/posts/${commentsPostId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      }, true);
      setCommentText('');
      const result = await api<any>(`/api/community/posts/${commentsPostId}/comments`);
      const rows = Array.isArray(result.comments) ? result.comments : [];
      const comments = rows.map(mapComment);
      setPosts(current => current.map(post => post.id === commentsPostId
        ? { ...post, comments, commentsCount: comments.length }
        : post));
    } catch (error) {
      Alert.alert('Could not comment', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setCommentPosting(false);
    }
  };

  const closeComments = () => {
    setCommentsPostId(null);
    setCommentText('');
  };

  const reportPost = () => {
    setOptionsPostId(null);
    Alert.alert('Report post', 'Post reporting is not yet available on the Community API.');
  };

  const renderPost = ({ item }: { item: Post }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{item.initials}</Text></View>
        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>{item.author}</Text>
          <Text style={styles.postTime}>{item.time}</Text>
        </View>
        <View style={styles.typeBadge}><Text style={styles.typeBadgeText}>{typeLabel(item.type)}</Text></View>
        <Pressable style={styles.moreButton} onPress={() => setOptionsPostId(item.id)} accessibilityRole="button" accessibilityLabel={`Options for ${item.author}'s post`} hitSlop={8}>
          <Text style={styles.moreText}>•••</Text>
        </Pressable>
      </View>
      <Text style={styles.postContent}>{item.content}</Text>
      <View style={styles.postStats}>
        <Text style={styles.statText}>{item.likes} likes</Text>
        <Text style={styles.statText}>{item.commentsCount} comments</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.actions}>
        <Pressable style={styles.actionButton} onPress={() => void toggleLike(item)} accessibilityRole="button">
          <Text style={[styles.actionText, item.liked && styles.activeText]}>{item.liked ? '♥  Liked' : '♡  Like'}</Text>
        </Pressable>
        <Pressable style={styles.actionButton} onPress={() => void openComments(item.id)} accessibilityRole="button">
          <Text style={styles.actionText}>◯  Comment</Text>
        </Pressable>
        <Pressable style={styles.actionButton} onPress={() => void toggleSave(item)} accessibilityRole="button">
          <Text style={[styles.actionText, item.saved && styles.activeText]}>{item.saved ? '◆  Saved' : '◇  Save'}</Text>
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
          <Text style={styles.headerSubtitle}>Think together. Build together.</Text>
        </View>
        <View style={styles.headerMark}><Text style={styles.headerMarkText}>UT-VL</Text></View>
      </View>

      <FlatList
        data={visiblePosts}
        keyExtractor={item => item.id}
        renderItem={renderPost}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.feedContent}
        refreshing={refreshing}
        onRefresh={() => void loadPosts(true)}
        ListHeaderComponent={
          <View>
            <View style={styles.intro}>
              <Text style={styles.introTitle}>Ideas become possibilities.</Text>
              <Text style={styles.introDescription}>Learn together, ask questions, share progress and turn meaningful ideas into real work.</Text>
            </View>
            <View style={styles.composer}>
              <Text style={styles.sectionTitle}>Create a post</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeSelector}>
                {TYPES.filter(item => item.id !== 'all').map(type => (
                  <Pressable key={type.id} onPress={() => setSelectedType(type.id as PostType)} style={[styles.typeOption, selectedType === type.id && styles.selectedType]}>
                    <Text style={[styles.typeOptionText, selectedType === type.id && styles.selectedTypeText]}>{type.label}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <TextInput value={composerText} onChangeText={setComposerText} placeholder="Share an idea, question or discovery..." placeholderTextColor="#777777" multiline maxLength={10000} textAlignVertical="top" style={styles.composerInput} />
              <View style={styles.composerFooter}>
                <Text style={styles.characterCount}>{composerText.length}/10000</Text>
                <Pressable onPress={() => void publishPost()} disabled={!composerText.trim() || posting} style={[styles.publishButton, (!composerText.trim() || posting) && styles.disabledButton]}>
                  {posting ? <ActivityIndicator color="#000000" /> : <Text style={styles.publishText}>Publish</Text>}
                </Pressable>
              </View>
            </View>
            <View style={styles.feedHeading}>
              <View>
                <Text style={styles.sectionTitle}>Explore the community</Text>
                <Text style={styles.feedSubtitle}>{visiblePosts.length} posts</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
              {TYPES.map(type => (
                <Pressable key={type.id} onPress={() => setFilter(type.id)} style={[styles.filterOption, filter === type.id && styles.activeFilter]}>
                  <Text style={[styles.filterText, filter === type.id && styles.activeFilterText]}>{type.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.emptyTitle}>Nothing here yet.</Text>}
            {!loading && <Text style={styles.emptyDescription}>Start a discussion or choose another category.</Text>}
          </View>
        }
        ListFooterComponent={<View style={{ height: 30 }} />}
      />

      <Modal visible={commentsPostId !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeComments}>
        <SafeAreaView style={styles.modalContainer}>
          <KeyboardAvoidingView style={styles.modalContainer} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Comments</Text>
              <Pressable onPress={closeComments}><Text style={styles.closeText}>Close</Text></Pressable>
            </View>
            <ScrollView style={styles.commentsList} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.commentsContent}>
              {selectedPost?.comments.length ? selectedPost.comments.map(comment => (
                <View key={comment.id} style={styles.commentCard}>
                  <View style={styles.commentAvatar}><Text style={styles.avatarText}>{comment.author.slice(0, 1).toUpperCase()}</Text></View>
                  <View style={styles.commentBody}>
                    <Text style={styles.commentAuthor}>{comment.author}</Text>
                    <Text style={styles.commentContent}>{comment.content}</Text>
                    <Text style={styles.commentDate}>{comment.time}</Text>
                  </View>
                </View>
              )) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>Start a conversation.</Text>
                  <Text style={styles.emptyDescription}>Be the first to comment on this post.</Text>
                </View>
              )}
            </ScrollView>
            <View style={styles.commentComposer}>
              <TextInput value={commentText} onChangeText={setCommentText} placeholder="Write a comment..." placeholderTextColor="#777777" multiline maxLength={5000} style={styles.commentInput} />
              <Pressable onPress={() => void sendComment()} disabled={!commentText.trim() || commentPosting} style={[styles.sendButton, (!commentText.trim() || commentPosting) && styles.disabledButton]}>
                {commentPosting ? <ActivityIndicator color="#000000" /> : <Text style={styles.publishText}>Send</Text>}
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      <Modal visible={optionsPostId !== null} transparent animationType="fade" onRequestClose={() => setOptionsPostId(null)}>
        <Pressable style={styles.overlay} onPress={() => setOptionsPostId(null)}>
          <Pressable style={styles.optionsSheet} onPress={() => {}}>
            <Text style={styles.optionsTitle}>Post options</Text>
            <Pressable style={styles.optionRow} onPress={reportPost}><Text style={styles.optionText}>Report post</Text></Pressable>
            <Pressable style={styles.optionRow} onPress={() => setOptionsPostId(null)}><Text style={styles.cancelText}>Cancel</Text></Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  header: { minHeight: 76, paddingHorizontal: 20, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#202020' },
  headerTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  headerSubtitle: { color: '#929292', fontSize: 12, marginTop: 3 },
  headerMark: { backgroundColor: '#171717', paddingHorizontal: 13, paddingVertical: 9, borderRadius: 9 },
  headerMarkText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  feedContent: { paddingHorizontal: 15, paddingBottom: 20 },
  intro: { paddingTop: 23, paddingBottom: 19 },
  introTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  introDescription: { color: '#929292', fontSize: 13, lineHeight: 21, marginTop: 8 },
  composer: { backgroundColor: '#101010', borderWidth: 1, borderColor: '#252525', borderRadius: 16, padding: 15 },
  sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  typeSelector: { gap: 8, paddingVertical: 14 },
  typeOption: { borderWidth: 1, borderColor: '#303030', backgroundColor: '#171717', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  selectedType: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  typeOptionText: { color: '#B0B0B0', fontSize: 11, fontWeight: '600' },
  selectedTypeText: { color: '#000000' },
  composerInput: { minHeight: 105, maxHeight: 220, color: '#FFFFFF', fontSize: 14, lineHeight: 21, padding: 12, backgroundColor: '#080808', borderWidth: 1, borderColor: '#252525', borderRadius: 10 },
  composerFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 13 },
  characterCount: { color: '#777777', fontSize: 11 },
  publishButton: { backgroundColor: '#FFFFFF', minWidth: 90, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 19, paddingVertical: 11, borderRadius: 22 },
  publishText: { color: '#000000', fontSize: 13, fontWeight: '800' },
  disabledButton: { opacity: 0.4 },
  feedHeading: { marginTop: 27, marginBottom: 13 },
  feedSubtitle: { color: '#777777', fontSize: 11, marginTop: 5 },
  filterList: { gap: 8, paddingBottom: 16 },
  filterOption: { borderWidth: 1, borderColor: '#292929', paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20 },
  activeFilter: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  filterText: { color: '#999999', fontSize: 11, fontWeight: '600' },
  activeFilterText: { color: '#000000' },
  postCard: { backgroundColor: '#101010', borderWidth: 1, borderColor: '#252525', borderRadius: 15, padding: 15, marginBottom: 12 },
  postHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 39, height: 39, borderRadius: 22, backgroundColor: '#292929', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  authorInfo: { flex: 1, marginLeft: 10 },
  authorName: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  postTime: { color: '#777777', fontSize: 11, marginTop: 4 },
  typeBadge: { backgroundColor: '#202020', borderRadius: 15, paddingHorizontal: 9, paddingVertical: 6 },
  typeBadgeText: { color: '#BBBBBB', fontSize: 9, fontWeight: '600' },
  moreButton: { paddingHorizontal: 9, paddingVertical: 5 },
  moreText: { color: '#AAAAAA', fontSize: 17 },
  postContent: { color: '#E5E5E5', fontSize: 14, lineHeight: 22, marginTop: 17, marginBottom: 16 },
  postStats: { flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 12 },
  statText: { color: '#858585', fontSize: 11 },
  divider: { height: 1, backgroundColor: '#292929' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 13 },
  actionButton: { paddingVertical: 5, paddingHorizontal: 3 },
  actionText: { color: '#A0A0A0', fontSize: 12, fontWeight: '600' },
  activeText: { color: '#FFFFFF' },
  emptyState: { paddingVertical: 45, alignItems: 'center', paddingHorizontal: 20 },
  emptyTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  emptyDescription: { color: '#888888', fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 9 },
  modalContainer: { flex: 1, backgroundColor: '#000000' },
  modalHeader: { height: 60, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: '#252525', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '700' },
  closeText: { color: '#CCCCCC', fontSize: 14 },
  commentsList: { flex: 1, paddingHorizontal: 16 },
  commentsContent: { flexGrow: 1 },
  commentCard: { flexDirection: 'row', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#222222' },
  commentAvatar: { width: 34, height: 34, borderRadius: 18, backgroundColor: '#292929', alignItems: 'center', justifyContent: 'center' },
  commentBody: { flex: 1, marginLeft: 10 },
  commentAuthor: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  commentContent: { color: '#D0D0D0', fontSize: 14, lineHeight: 21, marginTop: 7 },
  commentDate: { color: '#777777', fontSize: 10, marginTop: 7 },
  commentComposer: { flexDirection: 'row', alignItems: 'flex-end', padding: 13, borderTopWidth: 1, borderTopColor: '#252525', gap: 10 },
  commentInput: { flex: 1, minHeight: 45, maxHeight: 110, backgroundColor: '#151515', borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, color: '#FFFFFF', fontSize: 13 },
  sendButton: { height: 43, minWidth: 65, backgroundColor: '#FFFFFF', borderRadius: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  optionsSheet: { backgroundColor: '#151515', padding: 20, paddingBottom: 35, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  optionsTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  optionRow: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#292929' },
  optionText: { color: '#FFFFFF', fontSize: 14 },
  cancelText: { color: '#AAAAAA', fontSize: 12, fontWeight: '600' },
});
