
import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type GroupType = 'Learning' | 'Project' | 'Creator' | 'Research';
type CategoryFilter = 'All' | GroupType;
type ActiveTab = 'discover' | 'joined';

type Group = {
  id: string;
  name: string;
  description: string;
  category: GroupType;
  members: number;
  projects: number;
  owner: string;
  joined: boolean;
  featured?: boolean;
};

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Learning',
  'Project',
  'Creator',
  'Research',
];

const INITIAL_GROUPS: Group[] = [
  {
    id: '1',
    name: 'Artificial Intelligence Lab',
    description:
      'Explore machine learning, neural networks, deep learning and real-world AI applications.',
    category: 'Learning',
    members: 1240,
    projects: 18,
    owner: 'AI Learning Community',
    joined: true,
    featured: true,
  },
  {
    id: '2',
    name: 'Future Builders',
    description:
      'A collaborative space for people building ambitious technology projects together.',
    category: 'Project',
    members: 856,
    projects: 32,
    owner: 'Future Builders',
    joined: false,
    featured: true,
  },
  {
    id: '3',
    name: 'Creator Collaboration Network',
    description:
      'Creators connect, form teams, develop educational content and launch initiatives.',
    category: 'Creator',
    members: 642,
    projects: 12,
    owner: 'UT-VL Creators',
    joined: false,
  },
  {
    id: '4',
    name: 'Quantum Research Circle',
    description:
      'Discuss quantum mechanics, physics, research papers and emerging discoveries.',
    category: 'Research',
    members: 438,
    projects: 9,
    owner: 'Quantum Circle',
    joined: false,
  },
  {
    id: '5',
    name: 'Startup & Innovation',
    description:
      'Share business ideas, develop products and collaborate on new ventures.',
    category: 'Project',
    members: 2180,
    projects: 41,
    owner: 'Innovation Network',
    joined: false,
  },
];

export default function CommunityGroupsScreen() {
  const [groups, setGroups] = useState<Group[]>(INITIAL_GROUPS);
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('discover');

  const [createVisible, setCreateVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] =
    useState<GroupType>('Learning');

  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(
    null,
  );

  const selectedGroup = groups.find(
    group => group.id === selectedGroupId,
  ) ?? null;

  const filteredGroups = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return groups.filter(group => {
      const matchesCategory =
        category === 'All' || group.category === category;

      const matchesTab =
        activeTab === 'discover' || group.joined;

      const matchesSearch =
        group.name.toLowerCase().includes(normalizedSearch) ||
        group.description.toLowerCase().includes(normalizedSearch) ||
        group.category.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesTab && matchesSearch;
    });
  }, [groups, category, activeTab, search]);

  const toggleJoin = (id: string) => {
    setGroups(previous =>
      previous.map(group =>
        group.id === id
          ? {
              ...group,
              joined: !group.joined,
              members: Math.max(
                0,
                group.members + (group.joined ? -1 : 1),
              ),
            }
          : group,
      ),
    );
  };

  const createGroup = () => {
    const name = newName.trim();
    const description = newDescription.trim();

    if (!name || !description) {
      Alert.alert(
        'Missing information',
        'Enter a group name and description.',
      );
      return;
    }

    const duplicate = groups.some(
      group => group.name.toLowerCase() === name.toLowerCase(),
    );

    if (duplicate) {
      Alert.alert(
        'Group already exists',
        'Choose a different group name.',
      );
      return;
    }

    const group: Group = {
      id: `local-${Date.now()}`,
      name,
      description,
      category: newCategory,
      members: 1,
      projects: 0,
      owner: 'You',
      joined: true,
    };

    setGroups(previous => [group, ...previous]);
    setActiveTab('joined');
    setCategory('All');
    setSearch('');
    setNewName('');
    setNewDescription('');
    setNewCategory('Learning');
    setCreateVisible(false);
  };

  const formatMembers = (count: number): string =>
    count >= 1000
      ? `${(count / 1000).toFixed(1)}K`
      : count.toString();

  const totalMembers = groups.reduce(
    (sum, group) => sum + group.members,
    0,
  );

  const totalProjects = groups.reduce(
    (sum, group) => sum + group.projects,
    0,
  );

  const renderGroup = ({ item }: { item: Group }) => (
    <Pressable
      style={styles.groupCard}
      onPress={() => setSelectedGroupId(item.id)}
    >
      <View style={styles.groupHeader}>
        <View style={styles.groupAvatar}>
          <Text style={styles.groupAvatarText}>
            {item.name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.groupInfo}>
          <Text style={styles.groupName}>{item.name}</Text>
          <Text style={styles.groupOwner}>{item.owner}</Text>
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

      <View style={styles.groupMetadata}>
        <Text style={styles.metadataText}>
          {formatMembers(item.members)} members
        </Text>
        <Text style={styles.metadataDot}>·</Text>
        <Text style={styles.metadataText}>
          {item.projects} projects
        </Text>
        <Text style={styles.metadataDot}>·</Text>
        <Text style={styles.metadataText}>{item.category}</Text>
      </View>

      <View style={styles.groupBottom}>
        <Pressable
          style={[
            styles.joinButton,
            item.joined && styles.joinedButton,
          ]}
          onPress={() => toggleJoin(item.id)}
        >
          <Text
            style={[
              styles.joinButtonText,
              item.joined && styles.joinedButtonText,
            ]}
          >
            {item.joined ? 'Joined' : 'Join group'}
          </Text>
        </Pressable>

        <Text style={styles.viewGroupText}>
          Explore group →
        </Text>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Groups & Teams</Text>
          <Text style={styles.headerSubtitle}>
            Find people. Build together.
          </Text>
        </View>

        <Pressable
          style={styles.createHeaderButton}
          onPress={() => setCreateVisible(true)}
        >
          <Text style={styles.createHeaderText}>＋ Create</Text>
        </Pressable>
      </View>

      <FlatList
        data={filteredGroups}
        keyExtractor={item => item.id}
        renderItem={renderGroup}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.hero}>
              <Text style={styles.heroEyebrow}>
                THE COLLABORATION NETWORK
              </Text>

              <Text style={styles.heroTitle}>
                Great things are built together.
              </Text>

              <Text style={styles.heroDescription}>
                Discover communities, connect with creators,
                build project teams and turn what you learn
                into something real.
              </Text>

              <View style={styles.heroStats}>
                <View>
                  <Text style={styles.statNumber}>
                    {formatMembers(totalMembers)}
                  </Text>
                  <Text style={styles.statLabel}>Members</Text>
                </View>

                <View>
                  <Text style={styles.statNumber}>
                    {groups.length}
                  </Text>
                  <Text style={styles.statLabel}>Groups</Text>
                </View>

                <View>
                  <Text style={styles.statNumber}>
                    {totalProjects}
                  </Text>
                  <Text style={styles.statLabel}>Projects</Text>
                </View>
              </View>
            </View>

            <View style={styles.searchContainer}>
              <Text style={styles.searchIcon}>⌕</Text>

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search groups and interests..."
                placeholderTextColor="#666666"
                style={styles.searchInput}
                autoCorrect={false}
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

            <View style={styles.mainTabs}>
              <Pressable
                style={[
                  styles.mainTab,
                  activeTab === 'discover' && styles.activeMainTab,
                ]}
                onPress={() => setActiveTab('discover')}
              >
                <Text
                  style={[
                    styles.mainTabText,
                    activeTab === 'discover' &&
                      styles.activeMainTabText,
                  ]}
                >
                  Discover
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.mainTab,
                  activeTab === 'joined' && styles.activeMainTab,
                ]}
                onPress={() => setActiveTab('joined')}
              >
                <Text
                  style={[
                    styles.mainTabText,
                    activeTab === 'joined' &&
                      styles.activeMainTabText,
                  ]}
                >
                  My groups
                </Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.categories}
            >
              {CATEGORIES.map(item => (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[
                    styles.categoryChip,
                    category === item && styles.activeCategory,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      category === item && styles.activeCategoryText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>
                {activeTab === 'discover'
                  ? 'Explore communities'
                  : 'Your communities'}
              </Text>

              <Text style={styles.sectionCount}>
                {filteredGroups.length} groups
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>◇</Text>

            <Text style={styles.emptyTitle}>No groups found</Text>

            <Text style={styles.emptyDescription}>
              Try another category or create a new group.
            </Text>

            <Pressable
              style={styles.emptyButton}
              onPress={() => setCreateVisible(true)}
            >
              <Text style={styles.emptyButtonText}>
                Create a group
              </Text>
            </Pressable>
          </View>
        }
        ListFooterComponent={<View style={{ height: 35 }} />}
      />

      <Modal
        visible={createVisible}
        animationType="slide"
        onRequestClose={() => setCreateVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create a group</Text>

            <Pressable onPress={() => setCreateVisible(false)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.modalContent}
          >
            <Text style={styles.inputLabel}>Group name</Text>

            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="e.g. AI Builders Network"
              placeholderTextColor="#666666"
              style={styles.modalInput}
              maxLength={70}
            />

            <Text style={styles.inputLabel}>Description</Text>

            <TextInput
              value={newDescription}
              onChangeText={setNewDescription}
              placeholder="What will members learn or build together?"
              placeholderTextColor="#666666"
              multiline
              maxLength={500}
              style={[
                styles.modalInput,
                styles.descriptionInput,
              ]}
            />

            <Text style={styles.inputLabel}>Group category</Text>

            <View style={styles.categoryGrid}>
              {CATEGORIES.filter(
                (item): item is GroupType => item !== 'All',
              ).map(item => (
                <Pressable
                  key={item}
                  style={[
                    styles.modalCategory,
                    newCategory === item &&
                      styles.modalCategoryActive,
                  ]}
                  onPress={() => setNewCategory(item)}
                >
                  <Text
                    style={[
                      styles.modalCategoryText,
                      newCategory === item &&
                        styles.modalCategoryTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.notice}>
              <Text style={styles.noticeTitle}>
                Before publishing
              </Text>

              <Text style={styles.noticeText}>
                Keep your group focused on learning,
                collaboration and constructive work.
              </Text>
            </View>

            <Pressable
              style={styles.publishButton}
              onPress={createGroup}
            >
              <Text style={styles.publishButtonText}>
                Create group
              </Text>
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <Modal
        visible={selectedGroupId !== null}
        animationType="slide"
        onRequestClose={() => setSelectedGroupId(null)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Group details</Text>

            <Pressable onPress={() => setSelectedGroupId(null)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>

          {selectedGroup && (
            <ScrollView
              contentContainerStyle={styles.detailContent}
            >
              <View style={styles.detailAvatar}>
                <Text style={styles.detailAvatarText}>
                  {selectedGroup.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              <Text style={styles.detailName}>
                {selectedGroup.name}
              </Text>

              <Text style={styles.detailCategory}>
                {selectedGroup.category} community
              </Text>

              <Text style={styles.detailDescription}>
                {selectedGroup.description}
              </Text>

              <View style={styles.detailStats}>
                <View>
                  <Text style={styles.statNumber}>
                    {formatMembers(selectedGroup.members)}
                  </Text>
                  <Text style={styles.statLabel}>Members</Text>
                </View>

                <View>
                  <Text style={styles.statNumber}>
                    {selectedGroup.projects}
                  </Text>
                  <Text style={styles.statLabel}>Projects</Text>
                </View>
              </View>

              <Text style={styles.detailSectionTitle}>
                About this group
              </Text>

              <Text style={styles.detailDescription}>
                Members can use this space to exchange knowledge,
                discuss ideas and collaborate on meaningful work.
              </Text>

              <Pressable
                style={[
                  styles.publishButton,
                  selectedGroup.joined && styles.leaveButton,
                ]}
                onPress={() => toggleJoin(selectedGroup.id)}
              >
                <Text
                  style={[
                    styles.publishButtonText,
                    selectedGroup.joined &&
                      styles.leaveButtonText,
                  ]}
                >
                  {selectedGroup.joined
                    ? 'Leave group'
                    : 'Join group'}
                </Text>
              </Pressable>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },

  header: {
    minHeight: 76,
    paddingHorizontal: 19,
    paddingVertical: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#222222',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#888888',
    fontSize: 12,
    marginTop: 4,
  },
  createHeaderButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  createHeaderText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '800',
  },

  listContent: { paddingHorizontal: 15 },
  hero: {
    paddingVertical: 25,
    borderBottomWidth: 1,
    borderBottomColor: '#222222',
  },
  heroEyebrow: {
    color: '#888888',
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    lineHeight: 35,
    marginTop: 12,
  },
  heroDescription: {
    color: '#999999',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },
  heroStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    paddingRight: 25,
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
  },
  statLabel: {
    color: '#777777',
    fontSize: 11,
    marginTop: 4,
  },

  searchContainer: {
    height: 49,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 13,
    marginTop: 20,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIcon: {
    color: '#999999',
    fontSize: 23,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
  },
  clearSearch: { color: '#AAAAAA', fontSize: 22 },

  mainTabs: {
    flexDirection: 'row',
    marginTop: 21,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  mainTab: {
    paddingVertical: 12,
    paddingHorizontal: 17,
    marginRight: 10,
  },
  activeMainTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#FFFFFF',
  },
  mainTabText: {
    color: '#777777',
    fontSize: 13,
    fontWeight: '600',
  },
  activeMainTabText: { color: '#FFFFFF' },

  categories: { paddingVertical: 16, gap: 8 },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#292929',
  },
  activeCategory: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  categoryText: {
    color: '#999999',
    fontSize: 11,
    fontWeight: '600',
  },
  activeCategoryText: { color: '#000000' },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  sectionCount: { color: '#777777', fontSize: 11 },

  groupCard: {
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#252525',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupAvatar: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: '#252525',
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupAvatarText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  groupInfo: { flex: 1, marginLeft: 11 },
  groupName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  groupOwner: {
    color: '#777777',
    fontSize: 10,
    marginTop: 5,
  },
  featuredBadge: {
    backgroundColor: '#252525',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  featuredText: {
    color: '#CCCCCC',
    fontSize: 8,
    fontWeight: '800',
  },
  groupDescription: {
    color: '#AAAAAA',
    fontSize: 12,
    lineHeight: 20,
    marginTop: 15,
  },
  groupMetadata: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    flexWrap: 'wrap',
  },
  metadataText: { color: '#888888', fontSize: 10 },
  metadataDot: {
    color: '#555555',
    marginHorizontal: 8,
  },
  groupBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: '#252525',
  },
  joinButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 17,
    paddingVertical: 9,
  },
  joinedButton: {
    backgroundColor: '#191919',
    borderWidth: 1,
    borderColor: '#383838',
  },
  joinButtonText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '800',
  },
  joinedButtonText: { color: '#FFFFFF' },
  viewGroupText: {
    color: '#BBBBBB',
    fontSize: 11,
    fontWeight: '600',
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyIcon: { color: '#FFFFFF', fontSize: 34 },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginTop: 12,
  },
  emptyDescription: {
    color: '#888888',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  emptyButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 22,
    marginTop: 19,
  },
  emptyButtonText: {
    color: '#000000',
    fontWeight: '700',
    fontSize: 12,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  modalHeader: {
    height: 60,
    paddingHorizontal: 19,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  closeText: { color: '#BBBBBB', fontSize: 13 },
  modalContent: { padding: 19, paddingBottom: 40 },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 9,
  },
  modalInput: {
    color: '#FFFFFF',
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 11,
    padding: 13,
    fontSize: 13,
  },
  descriptionInput: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  modalCategory: {
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  modalCategoryActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  modalCategoryText: {
    color: '#AAAAAA',
    fontSize: 12,
  },
  modalCategoryTextActive: {
    color: '#000000',
    fontWeight: '700',
  },

  notice: {
    backgroundColor: '#101010',
    borderRadius: 11,
    padding: 14,
    marginTop: 25,
  },
  noticeTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  noticeText: {
    color: '#888888',
    fontSize: 11,
    lineHeight: 18,
    marginTop: 6,
  },
  publishButton: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 25,
    marginTop: 25,
  },
  publishButtonText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '800',
  },

  detailContent: {
    padding: 22,
    alignItems: 'center',
    paddingBottom: 45,
  },
  detailAvatar: {
    width: 75,
    height: 75,
    borderRadius: 23,
    backgroundColor: '#222222',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
  },
  detailAvatarText: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
  },
  detailName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 18,
  },
  detailCategory: {
    color: '#888888',
    fontSize: 12,
    marginTop: 7,
  },
  detailDescription: {
    color: '#AAAAAA',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 18,
  },
  detailStats: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#101010',
    padding: 20,
    borderRadius: 15,
    marginTop: 25,
  },
  detailSectionTitle: {
    alignSelf: 'flex-start',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 28,
  },
  leaveButton: {
    backgroundColor: '#191919',
    borderWidth: 1,
    borderColor: '#444444',
  },
  leaveButtonText: { color: '#FFFFFF' },
});
