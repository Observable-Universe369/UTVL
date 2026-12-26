
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

type CommunityComment = {
  id: string;
  name: string;
  time: string;
  text: string;
  likes: number;
};

const INITIAL_COMMENTS: CommunityComment[] = [
  {
    id: '1',
    name: 'Arjun Mehta',
    time: '25 min ago',
    text: 'The explanation of gradient descent is very useful. I would like to explore its implementation.',
    likes: 18,
  },
  {
    id: '2',
    name: 'Sarah Wilson',
    time: '1 hour ago',
    text: 'I think we can turn this learning into a small collaborative machine learning project.',
    likes: 12,
  },
  {
    id: '3',
    name: 'Rohan Shah',
    time: '2 hours ago',
    text: 'Great breakdown. The connection between mathematics and actual model training is interesting.',
    likes: 7,
  },
];

const LEARNING_POINTS = [
  'The role of a loss function in measuring prediction errors.',
  'How gradients indicate the direction of parameter updates.',
  'Why the learning rate matters during model training.',
  'How repeated optimization improves model performance.',
];

export default function CommunityPostDetailsScreen() {
  const router = useRouter();

  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState<CommunityComment[]>(
    INITIAL_COMMENTS,
  );

  const submitComment = () => {
    const trimmedComment = comment.trim();

    if (!trimmedComment) {
      Alert.alert('Empty comment', 'Write something before publishing.');
      return;
    }

    const newComment: CommunityComment = {
      id: String(Date.now()),
      name: 'You',
      time: 'Just now',
      text: trimmedComment,
      likes: 0,
    };

    setComments(previous => [newComment, ...previous]);
    setComment('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Post details</Text>
          <Text style={styles.headerSubtitle}>UT-VL Community</Text>
        </View>

        <Pressable
          onPress={() =>
            Alert.alert(
              'Post options',
              'More options will be available here.',
            )
          }
          style={styles.moreButton}
          accessibilityRole="button"
          accessibilityLabel="More post options"
        >
          <Text style={styles.moreIcon}>•••</Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.authorRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>AK</Text>
          </View>

          <View style={styles.authorInfo}>
            <View style={styles.authorNameRow}>
              <Text style={styles.authorName}>Aditya Kumar</Text>
              <Text style={styles.verified}>✓</Text>
            </View>
            <Text style={styles.authorMeta}>
              Learning Creator · 2 hours ago
            </Text>
          </View>

          <Pressable
            style={styles.followButton}
            onPress={() =>
              Alert.alert(
                'Follow',
                'Follow functionality will be connected later.',
              )
            }
          >
            <Text style={styles.followText}>Follow</Text>
          </Pressable>
        </View>

        <View style={styles.categoryRow}>
          <Text style={styles.categoryTag}>AI &amp; MACHINE LEARNING</Text>
          <Text style={styles.publicTag}>PUBLIC POST</Text>
        </View>

        <Text style={styles.postTitle}>
          Understanding Gradient Descent: From Mathematics to Real AI Models
        </Text>

        <Text style={styles.postDescription}>
          After studying the fundamentals of machine learning, I explored how
          gradient descent helps models improve their predictions.
          {'\n\n'}
          What I learned is that training an AI model is not simply about
          feeding it data. It involves continuously adjusting parameters
          to reduce the error between predictions and actual results.
          {'\n\n'}
          Here are some important concepts I understood:
        </Text>

        <View style={styles.learningPoints}>
          {LEARNING_POINTS.map((item, index) => (
            <View key={index} style={styles.learningPoint}>
              <Text style={styles.pointNumber}>{index + 1}</Text>
              <Text style={styles.pointText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sourceCard}>
          <Text style={styles.sourceEyebrow}>LEARNING SOURCE</Text>
          <Text style={styles.sourceTitle}>Original learning material</Text>
          <Text style={styles.sourceDescription}>
            Understanding Gradient Descent — Educational video
          </Text>
          <View style={styles.sourceFooter}>
            <Text style={styles.sourcePlatform}>
              YouTube · Learning content
            </Text>
            <Text style={styles.sourceArrow}>↗</Text>
          </View>
        </View>

        <View style={styles.projectCard}>
          <View style={styles.projectTop}>
            <Text style={styles.projectEyebrow}>
              APPLICATION OF LEARNING
            </Text>
            <Text style={styles.projectBadge}>PROJECT IDEA</Text>
          </View>

          <Text style={styles.projectTitle}>
            Build a Gradient Descent Visualizer
          </Text>

          <Text style={styles.projectDescription}>
            Create an interactive application that demonstrates how
            gradient descent finds the minimum of a mathematical function.
          </Text>

          <Pressable
            style={styles.projectButton}
            onPress={() =>
              Alert.alert(
                'Project details',
                'Project workspace will be connected later.',
              )
            }
          >
            <Text style={styles.projectButtonText}>Explore project →</Text>
          </Pressable>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            style={styles.actionItem}
            onPress={() => setLiked(previous => !previous)}
          >
            <Text style={styles.actionIcon}>{liked ? '♥' : '♡'}</Text>
            <Text style={[styles.actionText, liked && styles.activeAction]}>
              {liked ? '249' : '248'} Likes
            </Text>
          </Pressable>

          <View style={styles.actionItem}>
            <Text style={styles.actionIcon}>○</Text>
            <Text style={styles.actionText}>
              {comments.length} Comments
            </Text>
          </View>

          <Pressable
            style={styles.actionItem}
            onPress={() => setSaved(previous => !previous)}
          >
            <Text style={styles.actionIcon}>{saved ? '▣' : '♧'}</Text>
            <Text style={[styles.actionText, saved && styles.activeAction]}>
              {saved ? 'Saved' : 'Save'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionItem}
            onPress={() =>
              Alert.alert(
                'Share post',
                'Post sharing will be connected later.',
              )
            }
          >
            <Text style={styles.actionIcon}>↗</Text>
            <Text style={styles.actionText}>Share</Text>
          </Pressable>
        </View>

        <View style={styles.divider} />

        <View style={styles.commentsHeader}>
          <Text style={styles.commentsTitle}>Discussion</Text>
          <Text style={styles.commentCount}>
            {comments.length} comments
          </Text>
        </View>

        <View style={styles.commentInputContainer}>
          <View style={styles.smallAvatar}>
            <Text style={styles.smallAvatarText}>Y</Text>
          </View>

          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Share your thoughts..."
            placeholderTextColor="#666666"
            style={styles.commentInput}
            multiline
          />

          <Pressable
            onPress={submitComment}
            style={styles.sendButton}
            accessibilityRole="button"
            accessibilityLabel="Publish comment"
          >
            <Text style={styles.sendText}>↑</Text>
          </Pressable>
        </View>

        {comments.map(item => (
          <View key={item.id} style={styles.commentCard}>
            <View style={styles.commentAvatar}>
              <Text style={styles.commentAvatarText}>
                {item.name.charAt(0)}
              </Text>
            </View>

            <View style={styles.commentBody}>
              <View style={styles.commentAuthorRow}>
                <Text style={styles.commentAuthor}>{item.name}</Text>
                <Text style={styles.commentTime}>{item.time}</Text>
              </View>

              <Text style={styles.commentText}>{item.text}</Text>

              <View style={styles.commentActions}>
                <Text style={styles.commentAction}>Reply</Text>
                <Text style={styles.commentAction}>
                  Like · {item.likes}
                </Text>
              </View>
            </View>
          </View>
        ))}

        <View style={styles.bottomNote}>
          <Text style={styles.bottomNoteText}>
            Learn something valuable. Share what you discover.
          </Text>
          <Text style={styles.bottomBrand}>UT-VL COMMUNITY</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  header: {
    height: 65,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  backButton: { width: 35 },
  backIcon: { color: '#FFFFFF', fontSize: 35 },
  headerCenter: { flex: 1, marginLeft: 5 },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  headerSubtitle: { color: '#777777', fontSize: 10, marginTop: 3 },
  moreButton: { padding: 10 },
  moreIcon: { color: '#FFFFFF', fontSize: 17 },
  content: { padding: 17, paddingBottom: 45 },

  authorRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: '#292929',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  authorInfo: { flex: 1, marginLeft: 11 },
  authorNameRow: { flexDirection: 'row', alignItems: 'center' },
  authorName: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  verified: { color: '#FFFFFF', marginLeft: 6, fontSize: 12 },
  authorMeta: { color: '#777777', fontSize: 10, marginTop: 5 },
  followButton: {
    borderWidth: 1,
    borderColor: '#555555',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followText: { color: '#FFFFFF', fontSize: 11, fontWeight: '600' },

  categoryRow: { flexDirection: 'row', gap: 8, marginTop: 24 },
  categoryTag: {
    color: '#CCCCCC',
    backgroundColor: '#202020',
    padding: 8,
    borderRadius: 6,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  publicTag: {
    color: '#999999',
    borderWidth: 1,
    borderColor: '#303030',
    padding: 8,
    borderRadius: 6,
    fontSize: 8,
  },
  postTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    lineHeight: 34,
    fontWeight: '800',
    marginTop: 18,
  },
  postDescription: {
    color: '#BBBBBB',
    fontSize: 13,
    lineHeight: 23,
    marginTop: 17,
  },

  learningPoints: {
    backgroundColor: '#101010',
    borderRadius: 13,
    padding: 15,
    marginTop: 19,
    gap: 16,
  },
  learningPoint: { flexDirection: 'row', alignItems: 'flex-start' },
  pointNumber: {
    color: '#FFFFFF',
    backgroundColor: '#292929',
    width: 25,
    height: 25,
    textAlign: 'center',
    textAlignVertical: 'center',
    borderRadius: 8,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  pointText: {
    color: '#BBBBBB',
    fontSize: 12,
    lineHeight: 19,
    flex: 1,
    marginLeft: 11,
  },

  sourceCard: {
    padding: 16,
    borderRadius: 13,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    marginTop: 22,
  },
  sourceEyebrow: {
    color: '#888888',
    fontSize: 9,
    letterSpacing: 1.5,
    fontWeight: '700',
  },
  sourceTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
  },
  sourceDescription: { color: '#AAAAAA', fontSize: 11, marginTop: 7 },
  sourceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#292929',
  },
  sourcePlatform: { color: '#777777', fontSize: 10 },
  sourceArrow: { color: '#FFFFFF', fontSize: 16 },

  projectCard: {
    padding: 16,
    backgroundColor: '#171717',
    borderRadius: 13,
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#333333',
  },
  projectTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projectEyebrow: { color: '#AAAAAA', fontSize: 9, letterSpacing: 1 },
  projectBadge: { color: '#FFFFFF', fontSize: 8, fontWeight: '700' },
  projectTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 15,
  },
  projectDescription: {
    color: '#AAAAAA',
    fontSize: 11,
    lineHeight: 19,
    marginTop: 8,
  },
  projectButton: {
    alignSelf: 'flex-start',
    marginTop: 15,
    paddingVertical: 9,
    paddingHorizontal: 13,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
  },
  projectButtonText: {
    color: '#000000',
    fontSize: 10,
    fontWeight: '700',
  },

  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 23,
    marginBottom: 20,
  },
  actionItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  actionIcon: { color: '#BBBBBB', fontSize: 19 },
  actionText: { color: '#999999', fontSize: 9 },
  activeAction: { color: '#FFFFFF' },
  divider: { height: 1, backgroundColor: '#292929' },

  commentsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 23,
  },
  commentsTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  commentCount: { color: '#777777', fontSize: 10 },

  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 19,
    padding: 10,
    backgroundColor: '#101010',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#292929',
  },
  smallAvatar: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#292929',
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallAvatarText: { color: '#FFFFFF', fontSize: 11 },
  commentInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12,
    paddingHorizontal: 10,
    maxHeight: 90,
    minHeight: 35,
  },
  sendButton: {
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: { color: '#000000', fontSize: 19, fontWeight: '700' },

  commentCard: { flexDirection: 'row', marginTop: 22 },
  commentAvatar: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#252525',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentAvatarText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  commentBody: { flex: 1, marginLeft: 11 },
  commentAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  commentAuthor: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  commentTime: { color: '#666666', fontSize: 9 },
  commentText: {
    color: '#AAAAAA',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
  commentActions: { flexDirection: 'row', gap: 18, marginTop: 10 },
  commentAction: { color: '#888888', fontSize: 10, fontWeight: '600' },

  bottomNote: {
    marginTop: 38,
    paddingVertical: 22,
    borderTopWidth: 1,
    borderTopColor: '#252525',
    alignItems: 'center',
  },
  bottomNoteText: { color: '#999999', fontSize: 11 },
  bottomBrand: {
    color: '#555555',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 9,
  },
});
