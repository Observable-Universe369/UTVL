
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
  visibility?: 'Public' | 'Private';
  featured?: boolean;
  trending?: boolean;
};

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

  // Replace this empty collection with groups retrieved from your backend.
  const [groups] = useState<Group[]>([]);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTab, setActiveTab] = useState<
    'Explore' | 'Trending' | 'Featured'
  >('Explore');

  const filteredGroups = useMemo(() => {
    return groups.filter(group => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        group.name.toLowerCase().includes(query) ||
        group.description.toLowerCase().includes(query) ||
        group.category.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === 'All' ||
        group.category === selectedCategory;

      const matchesTab =
        activeTab === 'Explore' ||
        (activeTab === 'Trending' && group.trending) ||
        (activeTab === 'Featured' && group.featured);

      return matchesSearch && matchesCategory && matchesTab;
    });
  }, [groups, search, selectedCategory, activeTab]);

  const openGroup = (group: Group) => {
    router.push({
      pathname: '/community-group-details',
      params: {
        groupId: group.id,
      },
    });
  };

  const renderGroup = ({ item }: { item: Group }) => (
    <Pressable
      style={styles.groupCard}
      onPress={() => openGroup(item)}
    >
      <View style={styles.groupTop}>
        <View style={styles.groupIdentity}>
          <View style={styles.groupAvatar}>
            <Text style={styles.groupAvatarText}>
              {item.name.substring(0, 2).toUpperCase()}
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
        <Text style={styles.visibilityText}>
          {item.visibility ?? 'Group'}
        </Text>

        <Text style={styles.openGroupText}>
          View group →
        </Text>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.eyebrow}>UTVL COMMUNITY</Text>

          <Text style={styles.headerTitle}>
            Discover groups
          </Text>

          <Text style={styles.headerSubtitle}>
            Find people who share your curiosity.
          </Text>
        </View>

        <Pressable
          style={styles.createButton}
          onPress={() => router.push('/community-create-group')}
        >
          <Text style={styles.createButtonText}>
            + Create
          </Text>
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
          <Pressable
            onPress={() => setSearch('')}
            hitSlop={10}
          >
            <Text style={styles.clearSearch}>×</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.tabs}>
        {(['Explore', 'Trending', 'Featured'] as const).map(tab => {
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
        <Text style={styles.categoryHeading}>
          EXPLORE INTERESTS
        </Text>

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
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>G</Text>
            </View>

            <Text style={styles.emptyTitle}>
              {search.trim()
                ? 'No matching groups'
                : 'No groups available yet'}
            </Text>

            <Text style={styles.emptyDescription}>
              {search.trim()
                ? 'Try a different search term or select another category.'
                : 'Communities will appear here when group data becomes available. You can also create a new group.'}
            </Text>

            {!search.trim() && (
              <Pressable
                style={styles.emptyCreateButton}
                onPress={() => router.push('/community-create-group')}
              >
                <Text style={styles.emptyCreateText}>
                  Create a group
                </Text>
              </Pressable>
            )}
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
  headerTextContainer: {
    flex: 1,
    marginRight: 10,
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
    flexGrow: 1,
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
  visibilityText: {
    color: '#888888',
    fontSize: 10,
  },
  openGroupText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 55,
    paddingHorizontal: 25,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#202020',
    borderWidth: 1,
    borderColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },
  emptyIconText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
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
    lineHeight: 19,
    marginTop: 8,
  },
  emptyCreateButton: {
    marginTop: 19,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 9,
  },
  emptyCreateText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '700',
  },
  footerNote: {
    color: '#666666',
    fontSize: 10,
    textAlign: 'center',
    paddingVertical: 22,
  },
});
