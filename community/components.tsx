
import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  StatusBar,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  FlatList,
  StyleSheet,
} from 'react-native';

type Section = 'Feed' | 'Groups' | 'Teams' | 'Projects' | 'Discover';
type PostType = 'Discussion' | 'Question' | 'Learning' | 'Achievement';

interface Post {
  id: string;
  author: string;
  role: string;
  time: string;
  type: PostType;
  content: string;
  likes: number;
  comments: number;
  liked?: boolean;
  source?: string;
}

interface CommunityGroup {
  id: string;
  name: string;
  category: string;
  description: string;
  members: string;
}

interface Team {
  id: string;
  name: string;
  focus: string;
  description: string;
  members: number;
  openRoles: string;
}

interface Project {
  id: string;
  name: string;
  category: string;
  description: string;
  creator: string;
  contributors: number;
}

interface Creator {
  id: string;
  name: string;
  category: string;
  description: string;
  followers: string;
  impact: string;
}

const COLORS = {
  background: '#000000',
  surface: '#101010',
  elevated: '#171717',
  border: '#252525',
  white: '#FFFFFF',
  secondary: '#A0A0A0',
  muted: '#707070',
};

const SECTIONS: Section[] = [
  'Feed',
  'Groups',
  'Teams',
  'Projects',
  'Discover',
];

const INITIAL_POSTS: Post[] = [
  {
    id: '1',
    author: 'UT-VL Community',
    role: 'Community announcement',
    time: 'Welcome',
    type: 'Achievement',
    content:
      'Welcome to UT-VL Community. Learn together, exchange knowledge, collaborate with others and turn what you learn into meaningful projects.',
    likes: 0,
    comments: 0,
  },
  {
    id: '2',
    author: 'Alex Morgan',
    role: 'Learner',
    time: '2 hours ago',
    type: 'Learning',
    content:
      'I have been exploring machine learning fundamentals and started building a small project to understand how classification models work. Looking for people interested in learning and experimenting together.',
    likes: 24,
    comments: 8,
    source: 'Learning source: Machine Learning fundamentals',
  },
  {
    id: '3',
    author: 'Technology Circle',
    role: 'Community member',
    time: '5 hours ago',
    type: 'Question',
    content:
      'What skills should someone focus on when starting to build real-world AI applications? I would like to hear practical experiences from people who have built projects.',
    likes: 16,
    comments: 12,
  },
];

const GROUPS: CommunityGroup[] = [
  {
    id: 'g1',
    name: 'Artificial Intelligence',
    category: 'Technology',
    description:
      'Explore AI, machine learning, research, models and practical applications.',
    members: '12.4K',
  },
  {
    id: 'g2',
    name: 'Future Entrepreneurs',
    category: 'Business',
    description:
      'Discuss startups, business models, innovation and building companies.',
    members: '8.2K',
  },
  {
    id: 'g3',
    name: 'Science Explorers',
    category: 'Science',
    description:
      'A place for scientific discoveries, questions and collaborative learning.',
    members: '6.7K',
  },
  {
    id: 'g4',
    name: 'Finance and Markets',
    category: 'Finance',
    description:
      'Learn about markets, financial systems, companies and economics.',
    members: '9.1K',
  },
];

const TEAMS: Team[] = [
  {
    id: 't1',
    name: 'NextGen AI Lab',
    focus: 'Artificial Intelligence',
    description:
      'Building practical AI tools and exploring intelligent systems.',
    members: 8,
    openRoles: '2 roles open',
  },
  {
    id: 't2',
    name: 'Open Science Initiative',
    focus: 'Research and Science',
    description:
      'A collaborative team working on accessible science projects.',
    members: 12,
    openRoles: '3 roles open',
  },
  {
    id: 't3',
    name: 'Future Builders',
    focus: 'Technology and Startups',
    description:
      'Turning useful ideas into products through collaborative work.',
    members: 6,
    openRoles: '1 role open',
  },
];

const PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'AI Study Assistant',
    category: 'Artificial Intelligence',
    description:
      'An experimental assistant designed to help learners understand complex subjects.',
    creator: 'NextGen AI Lab',
    contributors: 5,
  },
  {
    id: 'p2',
    name: 'Open Knowledge Map',
    category: 'Education',
    description:
      'Connecting learning resources, concepts and practical projects.',
    creator: 'Independent learners',
    contributors: 4,
  },
  {
    id: 'p3',
    name: 'Climate Data Explorer',
    category: 'Science',
    description:
      'Exploring environmental datasets and making scientific information accessible.',
    creator: 'Open Science Initiative',
    contributors: 7,
  },
];

const CREATORS: Creator[] = [
  {
    id: 'c1',
    name: 'Science and Technology',
    category: 'Science',
    description:
      'Educational content covering discoveries, technology and scientific ideas.',
    followers: '245K',
    impact: 'Learning creator',
  },
  {
    id: 'c2',
    name: 'AI Learning Network',
    category: 'Artificial Intelligence',
    description:
      'Helping people understand AI concepts and practical applications.',
    followers: '180K',
    impact: 'Technology creator',
  },
  {
    id: 'c3',
    name: 'Business Explained',
    category: 'Business',
    description:
      'Exploring business fundamentals, companies and entrepreneurship.',
    followers: '98K',
    impact: 'Business creator',
  },
];

const POST_FILTERS = [
  'All',
  'Discussion',
  'Question',
  'Learning',
  'Achievement',
];

function Avatar({
  label,
  size = 42,
}: {
  label: string;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.avatarText, { fontSize: size * 0.38 }]}>
        {label.slice(0, 1).toUpperCase()}
      </Text>
    </View>
  );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionHeadingTitle}>{title}</Text>
      {subtitle ? (
        <Text style={styles.sectionHeadingSubtitle}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

function EmptyMessage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>
    </View>
  );
}

export default function CommunityScreen() {
  const [section, setSection] = useState<Section>('Feed');
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [postType, setPostType] = useState<PostType>('Discussion');

  const visiblePosts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return posts.filter(post => {
      const matchesFilter =
        filter === 'All' || post.type === filter;

      const matchesSearch =
        !query ||
        post.content.toLowerCase().includes(query) ||
        post.author.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [posts, filter, search]);

  const publishPost = () => {
    const content = draft.trim();
    if (!content) return;

    const newPost: Post = {
      id: `${Date.now()}`,
      author: 'You',
      role: 'Community member',
      time: 'Just now',
      type: postType,
      content,
      likes: 0,
      comments: 0,
    };

    setPosts(previous => [newPost, ...previous]);
    setDraft('');
    setPostType('Discussion');
    setFilter('All');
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
                post.likes + (post.liked ? -1 : 1),
              ),
            }
          : post,
      ),
    );
  };

  const renderPost = ({ item }: { item: Post }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <Avatar label={item.author} />
        <View style={styles.postAuthorInfo}>
          <Text style={styles.postAuthor}>{item.author}</Text>
          <Text style={styles.postMeta}>
            {item.role} · {item.time}
          </Text>
        </View>
        <View style={styles.postTypeBadge}>
          <Text style={styles.postTypeText}>{item.type}</Text>
        </View>
      </View>

      <Text style={styles.postContent}>{item.content}</Text>

      {item.source ? (
        <View style={styles.sourceBox}>
          <Text style={styles.sourceText}>{item.source}</Text>
        </View>
      ) : null}

      <View style={styles.postStats}>
        <Text style={styles.statText}>{item.likes} likes</Text>
        <Text style={styles.statText}>{item.comments} comments</Text>
      </View>

      <View style={styles.postDivider} />

      <View style={styles.postActions}>
        <Pressable
          style={styles.postAction}
          onPress={() => toggleLike(item.id)}
        >
          <Text style={item.liked ? styles.activeAction : styles.actionText}>
            {item.liked ? '♥  Liked' : '♡  Like'}
          </Text>
        </Pressable>

        <Pressable style={styles.postAction}>
          <Text style={styles.actionText}>◯  Comment</Text>
        </Pressable>

        <Pressable style={styles.postAction}>
          <Text style={styles.actionText}>◇  Share</Text>
        </Pressable>
      </View>
    </View>
  );

  const renderFeed = () => (
    <>
      <View style={styles.welcome}>
        <Text style={styles.welcomeTitle}>
          Knowledge connects us.
        </Text>
        <Text style={styles.welcomeDescription}>
          Share what you learn, meet curious minds and build
          something meaningful together.
        </Text>
      </View>

      <View style={styles.composer}>
        <View style={styles.composerTop}>
          <Avatar label="You" size={38} />
          <Text style={styles.composerPrompt}>
            What have you learned or discovered?
          </Text>
        </View>

        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Share an idea, ask a question or tell us what you are building..."
          placeholderTextColor={COLORS.muted}
          multiline
          maxLength={10000}
          textAlignVertical="top"
          style={styles.composerInput}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.composerTypes}
        >
          {(['Discussion', 'Question', 'Learning', 'Achievement'] as PostType[])
            .map(type => (
              <Pressable
                key={type}
                onPress={() => setPostType(type)}
                style={[
                  styles.composerType,
                  postType === type && styles.composerTypeActive,
                ]}
              >
                <Text
                  style={[
                    styles.composerTypeText,
                    postType === type && styles.composerTypeTextActive,
                  ]}
                >
                  {type}
                </Text>
              </Pressable>
            ))}
        </ScrollView>

        <View style={styles.composerBottom}>
          <Text style={styles.characterCount}>
            {draft.length}/10000
          </Text>
          <Pressable
            onPress={publishPost}
            disabled={!draft.trim()}
            style={[
              styles.publishButton,
              !draft.trim() && styles.disabledButton,
            ]}
          >
            <Text style={styles.publishButtonText}>Publish</Text>
          </Pressable>
        </View>
      </View>

      <SectionHeading
        title="Community feed"
        subtitle={`${visiblePosts.length} posts`}
      />

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search posts and discussions..."
        placeholderTextColor={COLORS.muted}
        style={styles.searchInput}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {POST_FILTERS.map(value => (
          <Pressable
            key={value}
            onPress={() => setFilter(value)}
            style={[
              styles.filterChip,
              filter === value && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === value && styles.filterTextActive,
              ]}
            >
              {value}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {visiblePosts.length ? (
        <FlatList
          data={visiblePosts}
          renderItem={renderPost}
          keyExtractor={item => item.id}
          scrollEnabled={false}
        />
      ) : (
        <EmptyMessage
          title="No posts found"
          description="Try another search or category."
        />
      )}
    </>
  );

  const renderGroups = () => (
    <>
      <View style={styles.pageIntro}>
        <Text style={styles.pageTitle}>Find your community.</Text>
        <Text style={styles.pageDescription}>
          Join people who share your interests, curiosity and goals.
        </Text>
      </View>

      <Pressable style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>＋  Create a group</Text>
      </Pressable>

      <SectionHeading
        title="Explore groups"
        subtitle="Communities built around knowledge and interests"
      />

      {GROUPS.map(group => (
        <View key={group.id} style={styles.directoryCard}>
          <View style={styles.directoryTop}>
            <Avatar label={group.name} size={46} />
            <View style={styles.directoryInfo}>
              <Text style={styles.directoryTitle}>{group.name}</Text>
              <Text style={styles.directoryCategory}>{group.category}</Text>
            </View>
          </View>
          <Text style={styles.directoryDescription}>
            {group.description}
          </Text>
          <View style={styles.directoryBottom}>
            <Text style={styles.directoryMeta}>
              {group.members} members
            </Text>
            <Pressable style={styles.outlineButton}>
              <Text style={styles.outlineButtonText}>View group</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </>
  );

  const renderTeams = () => (
    <>
      <View style={styles.pageIntro}>
        <Text style={styles.pageTitle}>Build together.</Text>
        <Text style={styles.pageDescription}>
          Find collaborators, form teams and work on ambitious ideas.
        </Text>
      </View>

      <Pressable style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>＋  Create a team</Text>
      </Pressable>

      <SectionHeading
        title="Discover teams"
        subtitle="People working towards shared goals"
      />

      {TEAMS.map(team => (
        <View key={team.id} style={styles.directoryCard}>
          <View style={styles.directoryTop}>
            <Avatar label={team.name} size={46} />
            <View style={styles.directoryInfo}>
              <Text style={styles.directoryTitle}>{team.name}</Text>
              <Text style={styles.directoryCategory}>{team.focus}</Text>
            </View>
          </View>
          <Text style={styles.directoryDescription}>
            {team.description}
          </Text>
          <View style={styles.teamInfoRow}>
            <Text style={styles.directoryMeta}>
              {team.members} members
            </Text>
            <Text style={styles.openRoles}>{team.openRoles}</Text>
          </View>
          <Pressable style={styles.outlineButton}>
            <Text style={styles.outlineButtonText}>Explore team</Text>
          </Pressable>
        </View>
      ))}
    </>
  );

  const renderProjects = () => (
    <>
      <View style={styles.pageIntro}>
        <Text style={styles.pageTitle}>Ideas into reality.</Text>
        <Text style={styles.pageDescription}>
          Discover projects inspired by learning and collaborate
          with people who build.
        </Text>
      </View>

      <Pressable style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>＋  Publish a project</Text>
      </Pressable>

      <SectionHeading
        title="Project showcase"
        subtitle="Discover what the community is creating"
      />

      {PROJECTS.map(project => (
        <View key={project.id} style={styles.projectCard}>
          <View style={styles.projectVisual}>
            <Text style={styles.projectVisualText}>
              {project.category.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.directoryTitle}>{project.name}</Text>
          <Text style={styles.directoryDescription}>
            {project.description}
          </Text>
          <View style={styles.projectBottom}>
            <View>
              <Text style={styles.directoryMeta}>
                By {project.creator}
              </Text>
              <Text style={styles.directoryMeta}>
                {project.contributors} contributors
              </Text>
            </View>
            <Pressable style={styles.outlineButton}>
              <Text style={styles.outlineButtonText}>Explore</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </>
  );

  const renderDiscover = () => (
    <>
      <View style={styles.pageIntro}>
        <Text style={styles.pageTitle}>Discover people.</Text>
        <Text style={styles.pageDescription}>
          Connect with creators, learners and people building
          valuable things.
        </Text>
      </View>

      <SectionHeading title="Creators to explore" />

      {CREATORS.map(creator => (
        <View key={creator.id} style={styles.directoryCard}>
          <View style={styles.directoryTop}>
            <Avatar label={creator.name} size={48} />
            <View style={styles.directoryInfo}>
              <Text style={styles.directoryTitle}>{creator.name}</Text>
              <Text style={styles.directoryCategory}>
                {creator.category}
              </Text>
            </View>
          </View>
          <Text style={styles.directoryDescription}>
            {creator.description}
          </Text>
          <View style={styles.directoryBottom}>
            <View>
              <Text style={styles.directoryMeta}>
                {creator.followers} followers
              </Text>
              <Text style={styles.creatorImpact}>{creator.impact}</Text>
            </View>
            <Pressable style={styles.outlineButton}>
              <Text style={styles.outlineButtonText}>View profile</Text>
            </Pressable>
          </View>
        </View>
      ))}

      <SectionHeading title="Explore opportunities" />
      <View style={styles.opportunityCard}>
        <Text style={styles.opportunityTitle}>
          Your next opportunity starts here.
        </Text>
        <Text style={styles.opportunityDescription}>
          Discover organizations, skill-based opportunities and
          collaborations as this ecosystem grows.
        </Text>
        <Pressable style={styles.outlineButton}>
          <Text style={styles.outlineButtonText}>
            Explore organizations
          </Text>
        </Pressable>
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Community</Text>
          <Text style={styles.headerSubtitle}>
            Think beyond. Build together.
          </Text>
        </View>
        <Pressable style={styles.messageButton}>
          <Text style={styles.messageButtonText}>Messages</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.navigation}
        contentContainerStyle={styles.navigationContent}
      >
        {SECTIONS.map(item => (
          <Pressable
            key={item}
            onPress={() => setSection(item)}
            style={[
              styles.navigationItem,
              section === item && styles.navigationItemActive,
            ]}
          >
            <Text
              style={[
                styles.navigationText,
                section === item && styles.navigationTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {section === 'Feed' && renderFeed()}
        {section === 'Groups' && renderGroups()}
        {section === 'Teams' && renderTeams()}
        {section === 'Projects' && renderProjects()}
        {section === 'Discover' && renderDiscover()}
        <View style={{ height: 35 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    minHeight: 76,
    paddingHorizontal: 18,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
  },
  messageButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
  },
  messageButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  navigation: {
    maxHeight: 53,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  navigationContent: {
    paddingHorizontal: 13,
    alignItems: 'center',
    gap: 5,
  },
  navigationItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  navigationItemActive: {
    backgroundColor: COLORS.white,
  },
  navigationText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  navigationTextActive: {
    color: COLORS.background,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 15,
    paddingTop: 17,
  },
  welcome: {
    paddingVertical: 9,
    marginBottom: 16,
  },
  welcomeTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  welcomeDescription: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  composer: {
    padding: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 27,
  },
  composerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  composerPrompt: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
  },
  avatar: {
    backgroundColor: '#292929',
    borderWidth: 1,
    borderColor: '#383838',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontWeight: '800',
  },
  composerInput: {
    minHeight: 90,
    maxHeight: 180,
    color: COLORS.white,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 13,
    padding: 11,
    backgroundColor: '#080808',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  composerTypes: {
    gap: 7,
    paddingVertical: 12,
  },
  composerType: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
  },
  composerTypeActive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.white,
  },
  composerTypeText: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '600',
  },
  composerTypeTextActive: {
    color: COLORS.background,
  },
  composerBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  characterCount: {
    color: COLORS.muted,
    fontSize: 10,
  },
  publishButton: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 19,
    paddingVertical: 10,
  },
  publishButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.4,
  },
  sectionHeading: {
    marginTop: 5,
    marginBottom: 14,
  },
  sectionHeadingTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
  },
  sectionHeadingSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  searchInput: {
    height: 45,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 13,
    color: COLORS.white,
    fontSize: 12,
    marginBottom: 12,
  },
  filterRow: {
    gap: 7,
    paddingBottom: 15,
  },
  filterChip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterChipActive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.white,
  },
  filterText: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '600',
  },
  filterTextActive: {
    color: COLORS.background,
  },
  postCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postAuthorInfo: {
    flex: 1,
    marginLeft: 10,
  },
  postAuthor: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  postMeta: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  postTypeBadge: {
    backgroundColor: '#202020',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 15,
  },
  postTypeText: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '600',
  },
  postContent: {
    color: '#E0E0E0',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 16,
  },
  sourceBox: {
    marginTop: 12,
    padding: 10,
    backgroundColor: '#191919',
    borderRadius: 9,
    borderLeftWidth: 2,
    borderLeftColor: '#FFFFFF',
  },
  sourceText: {
    color: COLORS.secondary,
    fontSize: 11,
  },
  postStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 17,
    marginBottom: 11,
  },
  statText: {
    color: COLORS.muted,
    fontSize: 10,
  },
  postDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
  },
  postAction: {
    paddingVertical: 4,
  },
  actionText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '600',
  },
  activeAction: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  pageIntro: {
    paddingVertical: 12,
    marginBottom: 13,
  },
  pageTitle: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '800',
  },
  pageDescription: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 27,
  },
  primaryButtonText: {
    color: COLORS.background,
    fontSize: 13,
    fontWeight: '800',
  },
  directoryCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
  },
  directoryTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  directoryInfo: {
    flex: 1,
    marginLeft: 11,
  },
  directoryTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  directoryCategory: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  directoryDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 14,
  },
  directoryBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 17,
  },
  directoryMeta: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 3,
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: '#454545',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  outlineButtonText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '600',
  },
  teamInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    marginBottom: 13,
  },
  openRoles: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '600',
  },
  projectCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 14,
    marginBottom: 13,
  },
  projectVisual: {
    height: 105,
    backgroundColor: '#1B1B1B',
    borderRadius: 10,
    justifyContent: 'flex-end',
    padding: 12,
    marginBottom: 14,
  },
  projectVisualText: {
    color: '#A0A0A0',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  projectBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  creatorImpact: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 4,
  },
  opportunityCard: {
    padding: 17,
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 15,
  },
  opportunityTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  opportunityDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 15,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 35,
  },
  emptyTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },
});
