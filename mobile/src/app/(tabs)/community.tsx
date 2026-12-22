
import React, { useMemo, useState } from 'react';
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
}

const TYPES: { id: PostType | 'all'; label: string }[] = [
  { id: 'all', label: 'All posts' },
  { id: 'discussion', label: 'Discussions' },
  { id: 'question', label: 'Questions' },
  { id: 'idea', label: 'Ideas' },
  { id: 'announcement', label: 'Announcements' },
];

const INITIAL_POSTS: Post[] = [
  {
    id: '1',
    author: 'UT-VL Community',
    initials: 'U',
    content:
      'Welcome to the UT-VL Community. Share what you are learning, ask meaningful questions, exchange ideas and build something valuable together.',
    type: 'announcement',
    time: 'Welcome',
    likes: 0,
    comments: [],
    liked: false,
    saved: false,
  },
];

const typeLabel = (type: PostType) =>
  TYPES.find(item => item.id === type)?.label ?? 'Discussion';

export default function CommunityScreen() {
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [filter, setFilter] = useState<PostType | 'all'>('all');
  const [selectedType, setSelectedType] =
    useState<PostType>('discussion');

  const [composerText, setComposerText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const [optionsPostId, setOptionsPostId] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  const visiblePosts = useMemo(
    () =>
      filter === 'all'
        ? posts
        : posts.filter(post => post.type === filter),
    [posts, filter]
  );

  const selectedPost = posts.find(post => post.id === commentsPostId);
  const optionsPost = posts.find(post => post.id === optionsPostId);

  const publishPost = () => {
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

    if (editingId) {
      setPosts(previous =>
        previous.map(post =>
          post.id === editingId
            ? {
                ...post,
                content,
                type: selectedType,
              }
            : post
        )
      );

      setEditingId(null);
    } else {
      const newPost: Post = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        author: 'You',
        initials: 'Y',
        content,
        type: selectedType,
        time: 'Just now',
        likes: 0,
        comments: [],
        liked: false,
        saved: false,
      };

      setPosts(previous => [newPost, ...previous]);
    }

    setComposerText('');
    setSelectedType('discussion');
    setPosting(false);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setComposerText('');
    setSelectedType('discussion');
  };

  const toggleLike = (id: string) => {
    setPosts(previous =>
      previous.map(post =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: Math.max(
                0,
                post.likes + (post.liked ? -1 : 1)
              ),
            }
          : post
      )
    );
  };

  const toggleSave = (id: string) => {
    setPosts(previous =>
      previous.map(post =>
        post.id === id
          ? { ...post, saved: !post.saved }
          : post
      )
    );
  };

  const sendComment = () => {
    const content = commentText.trim();

    if (!content || !commentsPostId) return;

    const newComment: Comment = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      author: 'You',
      content,
      time: 'Just now',
      replies: [],
    };

    setPosts(previous =>
      previous.map(post =>
        post.id === commentsPostId
          ? {
              ...post,
              comments: [...post.comments, newComment],
            }
          : post
      )
    );

    setCommentText('');
  };

  const openComments = (id: string) => {
    setCommentText('');
    setCommentsPostId(id);
  };

  const closeComments = () => {
    setCommentsPostId(null);
    setCommentText('');
  };

  const editPost = (post: Post) => {
    setComposerText(post.content);
    setSelectedType(post.type);
    setEditingId(post.id);
    setOptionsPostId(null);
    setFilter('all');
  };

  const deletePost = (id: string) => {
    Alert.alert(
      'Delete post',
      'Delete this post from the local preview?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setPosts(previous =>
              previous.filter(post => post.id !== id)
            );

            setOptionsPostId(null);

            if (editingId === id) {
              cancelEditing();
            }
          },
        },
      ]
    );
  };

  const reportPost = () => {
    setOptionsPostId(null);

    Alert.alert(
      'Report',
      'This is a UI preview. Report submission is not connected.'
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
        <Text style={styles.statText}>
          {item.likes} likes
        </Text>

        <Text style={styles.statText}>
          {item.comments.length} comments
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.actions}>
        <Pressable
          style={styles.actionButton}
          onPress={() => toggleLike(item.id)}
          accessibilityRole="button"
        >
          <Text
            style={[
              styles.actionText,
              item.liked && styles.activeText,
            ]}
          >
            {item.liked ? '♥  Liked' : '♡  Like'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.actionButton}
          onPress={() => openComments(item.id)}
          accessibilityRole="button"
        >
          <Text style={styles.actionText}>◯  Comment</Text>
        </Pressable>

        <Pressable
          style={styles.actionButton}
          onPress={() => toggleSave(item.id)}
          accessibilityRole="button"
        >
          <Text
            style={[
              styles.actionText,
              item.saved && styles.activeText,
            ]}
          >
            {item.saved ? '◆  Saved' : '◇  Save'}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* React Native 0.88: backgroundColor removed from StatusBar props */}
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
                        selectedType === type.id &&
                          styles.selectedTypeText,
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
                  onPress={publishPost}
                  disabled={!composerText.trim() || posting}
                  style={[
                    styles.publishButton,
                    (!composerText.trim() || posting) &&
                      styles.disabledButton,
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
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Nothing here yet.</Text>

            <Text style={styles.emptyDescription}>
              Start a discussion or choose another category.
            </Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 30 }} />}
      />

      {/* Comments modal */}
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
              {selectedPost?.comments.length ? (
                selectedPost.comments.map(comment => (
                  <View key={comment.id} style={styles.commentCard}>
                    <View style={styles.commentAvatar}>
                      <Text style={styles.avatarText}>Y</Text>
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
                  <Text style={styles.emptyTitle}>
                    Start a conversation.
                  </Text>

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
                onPress={sendComment}
                disabled={!commentText.trim()}
                style={[
                  styles.sendButton,
                  !commentText.trim() && styles.disabledButton,
                ]}
              >
                <Text style={styles.publishText}>Send</Text>
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* Post options modal */}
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
          <Pressable
            style={styles.optionsSheet}
            onPress={() => {}}
          >
            <Text style={styles.optionsTitle}>Post options</Text>

            {optionsPost?.author === 'You' && (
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

            <Pressable
              style={styles.optionRow}
              onPress={reportPost}
            >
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
  headerMark: {
    backgroundColor: '#171717',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
  },
  headerMarkText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  feedContent: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  intro: {
    paddingTop: 23,
    paddingBottom: 19,
  },
  introTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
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
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelText: {
    color: '#AAAAAA',
    fontSize: 12,
    fontWeight: '600',
  },
  typeSelector: {
    gap: 8,
    paddingVertical: 14,
  },
  typeOption: {
    borderWidth: 1,
    borderColor: '#303030',
    backgroundColor: '#171717',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  selectedType: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  typeOptionText: {
    color: '#B0B0B0',
    fontSize: 11,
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
  publishText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.4,
  },

  feedHeading: {
    marginTop: 27,
    marginBottom: 13,
  },
  feedSubtitle: {
    color: '#777777',
    fontSize: 11,
    marginTop: 5,
  },
  filterList: {
    gap: 8,
    paddingBottom: 16,
  },
  filterOption: {
    borderWidth: 1,
    borderColor: '#292929',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
  },
  activeFilter: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  filterText: {
    color: '#999999',
    fontSize: 11,
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#000000',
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
    fontSize: 14,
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
  postTime: {
    color: '#777777',
    fontSize: 11,
    marginTop: 4,
  },
  typeBadge: {
    backgroundColor: '#202020',
    borderRadius: 15,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  typeBadgeText: {
    color: '#BBBBBB',
    fontSize: 9,
    fontWeight: '600',
  },
  moreButton: {
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  moreText: {
    color: '#AAAAAA',
    fontSize: 17,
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
  divider: {
    height: 1,
    backgroundColor: '#292929',
  },
  actions: {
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
  activeText: {
    color: '#FFFFFF',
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
  closeText: {
    color: '#CCCCCC',
    fontSize: 14,
  },
  commentsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  commentsContent: {
    flexGrow: 1,
  },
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
  commentBody: {
    flex: 1,
    marginLeft: 10,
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
  optionText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  deleteText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
});
