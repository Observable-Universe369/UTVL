
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const POST_TYPES = [
  { id: 'Learning', icon: '◈', description: 'Share what you learned' },
  { id: 'Project', icon: '⌘', description: 'Showcase something you built' },
  { id: 'Research', icon: '⌕', description: 'Publish research and discoveries' },
  { id: 'Discussion', icon: '◎', description: 'Start a meaningful discussion' },
  { id: 'Business', icon: '↗', description: 'Business and finance insights' },
  { id: 'Achievement', icon: '✦', description: 'Share your accomplishments' },
  { id: 'Creator Update', icon: '▷', description: 'Publish creator updates' },
] as const;

const VISIBILITY_OPTIONS = ['Everyone', 'My groups', 'Only me'] as const;

type PostType = (typeof POST_TYPES)[number]['id'];
type Visibility = (typeof VISIBILITY_OPTIONS)[number];

export default function CommunityCreatePostScreen() {
  const router = useRouter();

  const [postType, setPostType] = useState<PostType>('Learning');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [channel, setChannel] = useState('');
  const [projectName, setProjectName] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [tags, setTags] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('Everyone');

  const showPreview = () => {
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle || !trimmedContent) {
      Alert.alert(
        'Incomplete post',
        'Please enter a title and description.',
      );
      return;
    }

    const previewDetails = [
      `Type: ${postType}`,
      `Title: ${trimmedTitle}`,
      `Visibility: ${visibility}`,
      tags.trim() ? `Tags: ${tags.trim()}` : '',
      postType === 'Learning' && videoTitle.trim()
        ? `Video: ${videoTitle.trim()}`
        : '',
      postType === 'Learning' && channel.trim()
        ? `Creator: ${channel.trim()}`
        : '',
      postType === 'Project' && projectName.trim()
        ? `Project: ${projectName.trim()}`
        : '',
      postType === 'Project' && technologies.trim()
        ? `Technologies: ${technologies.trim()}`
        : '',
      '',
      'Publishing is not connected yet. This is a local preview.',
    ].filter(Boolean);

    Alert.alert('Post preview', previewDetails.join('\n'));
  };

  const getVisibilityDescription = (item: Visibility) => {
    switch (item) {
      case 'Everyone':
        return 'Visible to the UTVL Community.';
      case 'My groups':
        return 'Share with your joined groups.';
      case 'Only me':
        return 'Keep this post private.';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Create a post</Text>
          <Text style={styles.headerSubtitle}>
            Share knowledge. Create value.
          </Text>
        </View>

        <Text style={styles.headerLabel}>UT-VL COMMUNITY</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.intro}>
          <Text style={styles.eyebrow}>YOUR IDEAS MATTER</Text>
          <Text style={styles.heading}>
            What would you like to share?
          </Text>
          <Text style={styles.introText}>
            Turn your learning, ideas and achievements into something
            valuable for the community.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose post type</Text>

          <View style={styles.typeGrid}>
            {POST_TYPES.map(item => {
              const active = postType === item.id;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => setPostType(item.id)}
                  style={[
                    styles.typeCard,
                    active && styles.typeCardActive,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.typeIcon, active && styles.activeText]}>
                    {item.icon}
                  </Text>
                  <Text style={[styles.typeTitle, active && styles.activeText]}>
                    {item.id}
                  </Text>
                  <Text style={styles.typeDescription}>
                    {item.description}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Post details</Text>

          <Text style={styles.label}>Title *</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Give your post a meaningful title"
            placeholderTextColor="#666666"
            style={styles.input}
            maxLength={120}
            accessibilityLabel="Post title"
          />

          <Text style={styles.counter}>{title.length}/120</Text>

          <Text style={styles.label}>Description *</Text>
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Explain your idea, discovery, project or discussion..."
            placeholderTextColor="#666666"
            style={[styles.input, styles.descriptionInput]}
            multiline
            textAlignVertical="top"
            maxLength={5000}
            accessibilityLabel="Post description"
          />

          <Text style={styles.counter}>{content.length}/5000</Text>
        </View>

        {postType === 'Learning' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Learning source</Text>
            <Text style={styles.sectionDescription}>
              Connect your learning to the educational content that inspired it.
            </Text>

            <Text style={styles.label}>Video title</Text>
            <TextInput
              value={videoTitle}
              onChangeText={setVideoTitle}
              placeholder="Which UTVL video did you learn from?"
              placeholderTextColor="#666666"
              style={styles.input}
            />

            <Text style={styles.label}>Creator / Channel</Text>
            <TextInput
              value={channel}
              onChangeText={setChannel}
              placeholder="Enter the creator or channel name"
              placeholderTextColor="#666666"
              style={styles.input}
            />
          </View>
        )}

        {postType === 'Project' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Project information</Text>

            <Text style={styles.label}>Project name or repository</Text>
            <TextInput
              value={projectName}
              onChangeText={setProjectName}
              placeholder="Enter your project name or link"
              placeholderTextColor="#666666"
              style={styles.input}
            />

            <Text style={styles.label}>Technologies used</Text>
            <TextInput
              value={technologies}
              onChangeText={setTechnologies}
              placeholder="Python, AI, React Native..."
              placeholderTextColor="#666666"
              style={styles.input}
            />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Topics and tags</Text>
          <Text style={styles.sectionDescription}>
            Help people interested in the same subjects discover your post.
          </Text>

          <TextInput
            value={tags}
            onChangeText={setTags}
            placeholder="AI, MachineLearning, Technology..."
            placeholderTextColor="#666666"
            style={styles.input}
            maxLength={300}
            accessibilityLabel="Topics and tags"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Attachments</Text>

          <Pressable
            style={styles.attachmentCard}
            onPress={() =>
              Alert.alert(
                'Attachments',
                'File and image uploads will be connected later.',
              )
            }
            accessibilityRole="button"
            accessibilityLabel="Add images or files"
          >
            <View style={styles.attachmentIcon}>
              <Text style={styles.attachmentPlus}>＋</Text>
            </View>

            <View style={styles.attachmentInfo}>
              <Text style={styles.attachmentTitle}>
                Add images or files
              </Text>
              <Text style={styles.attachmentDescription}>
                Upload project screenshots, documents and visual references.
              </Text>
            </View>

            <Text style={styles.attachmentArrow}>→</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Post visibility</Text>

          {VISIBILITY_OPTIONS.map(item => {
            const selected = visibility === item;

            return (
              <Pressable
                key={item}
                style={styles.visibilityRow}
                onPress={() => setVisibility(item)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <View style={styles.visibilityInfo}>
                  <Text style={styles.visibilityTitle}>{item}</Text>
                  <Text style={styles.visibilityDescription}>
                    {getVisibilityDescription(item)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.radio,
                    selected && styles.radioActive,
                  ]}
                >
                  {selected && <View style={styles.radioDot} />}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.guideline}>
          <Text style={styles.guidelineTitle}>
            Community publishing principles
          </Text>
          <Text style={styles.guidelineText}>
            • Share authentic knowledge and experiences.
          </Text>
          <Text style={styles.guidelineText}>
            • Credit original creators and sources.
          </Text>
          <Text style={styles.guidelineText}>
            • Keep discussions constructive and respectful.
          </Text>
          <Text style={styles.guidelineText}>
            • Do not publish misleading financial claims.
          </Text>
        </View>

        <Pressable
          style={styles.publishButton}
          onPress={showPreview}
          accessibilityRole="button"
        >
          <Text style={styles.publishText}>Preview post</Text>
          <Text style={styles.publishArrow}>→</Text>
        </Pressable>

        <Text style={styles.footer}>
          UTVL COMMUNITY · KNOWLEDGE INTO ACTION
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    minHeight: 72,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  back: {
    width: 35,
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 36,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#888888',
    fontSize: 10,
    marginTop: 4,
  },
  headerLabel: {
    color: '#777777',
    fontSize: 8,
    letterSpacing: 1,
  },
  content: {
    padding: 17,
    paddingBottom: 45,
  },
  intro: {
    marginBottom: 28,
    marginTop: 10,
  },
  eyebrow: {
    color: '#888888',
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '800',
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    marginTop: 12,
    lineHeight: 34,
  },
  introText: {
    color: '#999999',
    fontSize: 12,
    lineHeight: 20,
    marginTop: 9,
  },
  section: {
    marginBottom: 29,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  sectionDescription: {
    color: '#888888',
    fontSize: 11,
    lineHeight: 18,
    marginBottom: 12,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  typeCard: {
    width: '48%',
    minHeight: 105,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
  },
  typeCardActive: {
    backgroundColor: '#191919',
    borderColor: '#FFFFFF',
  },
  typeIcon: {
    color: '#BBBBBB',
    fontSize: 19,
    marginBottom: 8,
  },
  typeTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  typeDescription: {
    color: '#777777',
    fontSize: 9,
    marginTop: 5,
    lineHeight: 14,
  },
  activeText: {
    color: '#FFFFFF',
  },
  label: {
    color: '#CCCCCC',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 11,
    padding: 13,
    color: '#FFFFFF',
    fontSize: 12,
    minHeight: 48,
  },
  descriptionInput: {
    minHeight: 150,
    lineHeight: 20,
  },
  counter: {
    color: '#666666',
    textAlign: 'right',
    fontSize: 9,
    marginTop: 6,
  },
  attachmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#444444',
    borderRadius: 13,
    backgroundColor: '#101010',
  },
  attachmentIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: '#252525',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  attachmentPlus: {
    color: '#FFFFFF',
    fontSize: 22,
  },
  attachmentInfo: {
    flex: 1,
  },
  attachmentTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  attachmentDescription: {
    color: '#888888',
    fontSize: 9,
    lineHeight: 15,
    marginTop: 5,
  },
  attachmentArrow: {
    color: '#BBBBBB',
    fontSize: 19,
  },
  visibilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  visibilityInfo: {
    flex: 1,
  },
  visibilityTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  visibilityDescription: {
    color: '#777777',
    fontSize: 10,
    marginTop: 5,
  },
  radio: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: '#777777',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: '#FFFFFF',
  },
  radioDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  guideline: {
    backgroundColor: '#101010',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: '#292929',
    marginBottom: 23,
  },
  guidelineTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 10,
  },
  guidelineText: {
    color: '#999999',
    fontSize: 10,
    lineHeight: 21,
  },
  publishButton: {
    height: 53,
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  publishText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '800',
  },
  publishArrow: {
    color: '#000000',
    fontSize: 20,
    marginLeft: 9,
  },
  footer: {
    color: '#555555',
    textAlign: 'center',
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 19,
  },
});
