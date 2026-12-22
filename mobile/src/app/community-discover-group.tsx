
import React, { useMemo, useState } from 'react';
import {
  FlatList,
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

type Group = {
  id: string;
  name: string;
  category: string;
  description: string;
  members: string;
  initials: string;
  featured?: boolean;
  trending?: boolean;
  activity: string;
};

const GROUPS: Group[] = [
  {
    id: '1',
    name: 'AI Research Collective',
    category: 'AI & Machine Learning',
    description:
      'Explore machine learning research, exchange ideas and develop practical AI projects.',
    members: '2.4K',
    initials: 'AI',
    featured: true,
    trending: true,
    activity: 'Active today',
  },
  {
    id: '2',
    name: 'Future Founders',
    category: 'Business',
    description:
      'A space for aspiring entrepreneurs to develop ideas and build meaningful ventures.',
    members: '1.8K',
    initials: 'FF',
    trending: true,
    activity: 'Active today',
  },
  {
    id: '3',
    name: 'Physics Explorers',
    category: 'Physics',
    description:
      'Discuss modern physics, quantum mechanics, cosmology and scientific discoveries.',
    members: '986',
    initials: 'PE',
    featured: true,
    activity: 'Active yesterday',
  },
  {
    id: '4',
    name: 'Technology Builders',
    category: 'Technology',
    description:
      'Learn software development, engineering and emerging technologies together.',
    members: '3.1K',
    initials: 'TB',
    trending: true,
    activity: 'Active today',
  },
  {
    id: '5',
    name: 'Financial Intelligence',
    category: 'Finance',
    description:
      'Understand financial systems, markets, economics and responsible investing.',
    members: '1.2K',
    initials: 'FI',
    activity: 'Active today',
  },
  {
    id: '6',
    name: 'Mathematics Lab',
    category: 'Mathematics',
    description:
      'Solve challenging problems and explore mathematics through collaboration.',
    members: '754',
    initials: 'ML',
    activity: 'Active yesterday',
  },
  {
    id: '7',
    name: 'Creative Innovation Studio',
    category: 'Creative Projects',
    description:
      'Share creative concepts, collaborate on projects and turn ideas into outcomes.',
    members: '621',
    initials: 'CI',
    activity: 'Active today',
  },
];

const CATEGORIES = [
  'All',
  'AI & Machine Learning',
  'Science',
  'Technology',
  'Business',
  'Finance',
  'Physics',
  'Mathematics',
  'Creative Projects',
];

export default function CommunityDiscoverGroupsScreen() {
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTab, setActiveTab] = useState('Explore');
  const [joinedGroups, setJoinedGroups] = useState<string[]>([]);

  const filteredGroups = useMemo(() => {
    return GROUPS.filter(group => {
      const matchesSearch =
        group.name.toLowerCase().includes(search.toLowerCase()) ||
        group.description.toLowerCase().includes(search.toLowerCase()) ||
        group.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' ||
        group.category === selectedCategory;

      const matchesTab =
        activeTab === 'Explore' ||
        (activeTab === 'Trending' && group.trending) ||
        (activeTab === 'Featured' && group.featured);

      return matchesSearch && matchesCategory && matchesTab;
    });
  }, [search, selectedCategory, activeTab]);

  const toggleJoin = (id: string) => {
    setJoinedGroups(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id],
    );
  };

  const openGroup = (group: Group) => {
    router.push({
      pathname: '/community-group-chat',
      params: { groupName: group.name },
    });
  };

  const renderGroup = ({ item }: { item: Group }) => {
    const joined = joinedGroups.includes(item.id);

    return (
      <Pressable
        style={styles.groupCard}
        onPress={() => openGroup(item)}
      >
        <View style={styles.groupTop}>
          <View style={styles.groupIdentity}>
            <View style={styles.groupAvatar}>
              <Text style={styles.groupAvatarText}>
                {item.initials}
              </Text>
            </View>

            <View style={styles.groupTitleArea}>
              <Text style={styles.groupName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.groupCategory}>
                {item.category}
              </Text>
            </View>
          </View>

          {item.featured && (
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredText}>FEATURED</Text>
            </View>
          )}
        </View>

        <Text style={styles.groupDescription} numberOfLines={3}>
          {item.description}
        </Text>

        <View style={styles.groupFooter}>
          <View style={styles.groupMetadata}>
            <Text style={styles.memberCount}>
              {item.members} members
            </Text>
            <View style={styles.metadataDot} />
            <Text style={styles.activityText}>
              {item.activity}
            </Text>
          </View>

          <Pressable
            onPress={() => toggleJoin(item.id)}
            style={[
              styles.joinButton,
              joined && styles.joinedButton,
            ]}
          >
            <Text
              style={[
                styles.joinButtonText,
                joined && styles.joinedButtonText,
              ]}
            >
              {joined ? 'Joined' : 'Join'}
            </Text>
          </Pressable>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>UTVL COMMUNITY</Text>
          <Text style={styles.headerTitle}>Discover groups</Text>
          <Text style={styles.headerSubtitle}>
            Find people who share your curiosity.
          </Text>
        </View>

        <Pressable
          style={styles.createButton}
          onPress={() => router.push('/community-create-group')}
        >
          <Text style={styles.createButtonText}>＋ Create</Text>
        </Pressable>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search groups, interests and topics..."
          placeholderTextColor="#666666"
          style={styles.searchInput}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Text style={styles.clearSearch}>×</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.tabs}>
        {['Explore', 'Trending', 'Featured'].map(tab => {
          const selected = activeTab === tab;

          return (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                selected && styles.selectedTab,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  selected && styles.selectedTabText,
                ]}
              >
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.categorySection}>
        <Text style={styles.categoryHeading}>EXPLORE INTERESTS</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {CATEGORIES.map(category => {
            const selected = selectedCategory === category;

            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryChip,
                  selected && styles.selectedCategoryChip,
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    selected && styles.selectedCategoryText,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.resultsHeader}>
        <View>
          <Text style={styles.resultsTitle}>
            {activeTab === 'Explore'
              ? 'Explore communities'
              : activeTab === 'Trending'
                ? 'Trending communities'
                : 'Featured communities'}
          </Text>
          <Text style={styles.resultsSubtitle}>
            Discover groups and collaborate with others.
          </Text>
        </View>

        <Text style={styles.resultsCount}>
          {filteredGroups.length} groups
        </Text>
      </View>

      <FlatList
        data={filteredGroups}
        keyExtractor={item => item.id}
        renderItem={renderGroup}
        contentContainerStyle={styles.groupList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No groups found</Text>
            <Text style={styles.emptyDescription}>
              Try another search or select a different category.
            </Text>
          </View>
        }
        ListFooterComponent={
          <Text style={styles.footerNote}>
            Discover. Connect. Learn. Build.
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    color: '#777777',
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: 7,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#888888',
    fontSize: 11,
    marginTop: 6,
  },
  createButton: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  createButtonText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '700',
  },
  searchContainer: {
    marginHorizontal: 17,
    height: 48,
    backgroundColor: '#111111',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
  },
  searchIcon: {
    color: '#AAAAAA',
    fontSize: 24,
    marginRight: 9,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12,
    paddingVertical: 8,
  },
  clearSearch: {
    color: '#FFFFFF',
    fontSize: 23,
    paddingHorizontal: 5,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 17,
    marginTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginRight: 9,
  },
  selectedTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#FFFFFF',
  },
  tabText: {
    color: '#777777',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedTabText: {
    color: '#FFFFFF',
  },
  categorySection: {
    marginTop: 18,
  },
  categoryHeading: {
    color: '#777777',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginHorizontal: 18,
    marginBottom: 12,
  },
  categoryList: {
    paddingHorizontal: 17,
    gap: 8,
    paddingBottom: 3,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#303030',
    backgroundColor: '#101010',
  },
  selectedCategoryChip: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  categoryChipText: {
    color: '#AAAAAA',
    fontSize: 10,
  },
  selectedCategoryText: {
    color: '#000000',
    fontWeight: '700',
  },
  resultsHeader: {
    marginHorizontal: 18,
    marginTop: 22,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultsTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  resultsSubtitle: {
    color: '#777777',
    fontSize: 10,
    marginTop: 5,
  },
  resultsCount: {
    color: '#888888',
    fontSize: 10,
  },
  groupList: {
    paddingHorizontal: 17,
    paddingBottom: 25,
  },
  groupCard: {
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#282828',
    borderRadius: 15,
    padding: 14,
    marginBottom: 12,
  },
  groupTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groupIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupAvatar: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#393939',
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupAvatarText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  groupTitleArea: {
    flex: 1,
    marginLeft: 11,
  },
  groupName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  groupCategory: {
    color: '#888888',
    fontSize: 10,
    marginTop: 5,
  },
  featuredBadge: {
    backgroundColor: '#252525',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
    marginLeft: 8,
  },
  featuredText: {
    color: '#D0D0D0',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  groupDescription: {
    color: '#AAAAAA',
    fontSize: 11,
    lineHeight: 18,
    marginTop: 14,
    marginBottom: 15,
  },
  groupFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#292929',
    paddingTop: 12,
  },
  groupMetadata: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  memberCount: {
    color: '#AAAAAA',
    fontSize: 9,
  },
  metadataDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#666666',
    marginHorizontal: 7,
  },
  activityText: {
    color: '#777777',
    fontSize: 9,
  },
  joinButton: {
    minWidth: 65,
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  joinedButton: {
    backgroundColor: '#292929',
    borderWidth: 1,
    borderColor: '#444444',
  },
  joinButtonText: {
    color: '#000000',
    fontSize: 10,
    fontWeight: '700',
  },
  joinedButtonText: {
    color: '#FFFFFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 55,
    paddingHorizontal: 25,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyDescription: {
    color: '#888888',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
  },
  footerNote: {
    color: '#666666',
    fontSize: 10,
    textAlign: 'center',
    paddingVertical: 22,
  },
});
