
import React, { useMemo, useState } from 'react';
import {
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
import { router } from 'expo-router';

type GroupCategory =
  | 'All'
  | 'Learning'
  | 'Technology'
  | 'Business'
  | 'Science'
  | 'Projects';

type ActualGroupCategory = Exclude<GroupCategory, 'All'>;

type Group = {
  id: string;
  name: string;
  description: string;
  category: ActualGroupCategory;
  members: number;
  activity: string;
  video?: string;
  isPrivate?: boolean;
  joined?: boolean;
};

const CATEGORIES: GroupCategory[] = [
  'All',
  'Learning',
  'Technology',
  'Business',
  'Science',
  'Projects',
];

const INITIAL_GROUPS: Group[] = [
  {
    id: '1',
    name: 'AI & Machine Learning',
    description:
      'Explore artificial intelligence, machine learning research, practical applications and new ideas.',
    category: 'Technology',
    members: 2840,
    activity: 'Active discussions',
    video: 'AI learning community',
    joined: true,
  },
  {
    id: '2',
    name: 'Build With What You Learn',
    description:
      'Turn knowledge from educational videos into real projects and share your progress.',
    category: 'Projects',
    members: 1240,
    activity: 'Project collaboration',
    video: 'Community learning projects',
    joined: true,
  },
  {
    id: '3',
    name: 'Business & Entrepreneurship',
    description:
      'Discuss business models, startups, markets, strategy and opportunities.',
    category: 'Business',
    members: 1960,
    activity: 'New conversations',
  },
  {
    id: '4',
    name: 'Physics & The Universe',
    description:
      'Discuss physics, cosmology, space discoveries and scientific questions.',
    category: 'Science',
    members: 875,
    activity: 'Knowledge exchange',
    video: 'Science learning',
  },
  {
    id: '5',
    name: 'Creators Collaboration Hub',
    description:
      'A place for creators to connect, form teams and collaborate on meaningful work.',
    category: 'Learning',
    members: 640,
    activity: 'Team formation',
  },
];

const formatMembers = (count: number): string =>
  count >= 1000
    ? `${(count / 1000).toFixed(count >= 10000 ? 0 : 1)}K`
    : String(count);

const getCategoryCode = (category: ActualGroupCategory): string => {
  switch (category) {
    case 'Technology':
      return 'AI';
    case 'Business':
      return 'BU';
    case 'Science':
      return 'SC';
    case 'Projects':
      return 'PR';
    default:
      return 'LE';
  }
};

export default function GroupsScreen() {
  const [groups, setGroups] = useState<Group[]>(INITIAL_GROUPS);
  const [category, setCategory] = useState<GroupCategory>('All');
  const [search, setSearch] = useState('');
  const [createVisible, setCreateVisible] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupCategory, setGroupCategory] =
    useState<ActualGroupCategory>('Learning');

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();

    return groups.filter((group) => {
      const matchesCategory =
        category === 'All' || group.category === category;

      const matchesSearch =
        !query ||
        group.name.toLowerCase().includes(query) ||
        group.description.toLowerCase().includes(query) ||
        group.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [groups, category, search]);

  const joinedGroups = useMemo(
    () => groups.filter((group) => group.joined),
    [groups],
  );

  const toggleJoin = (id: string) => {
    setGroups((current) =>
      current.map((group) =>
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
    const name = groupName.trim();
    const description = groupDescription.trim();

    if (!name || !description) {
      Alert.alert(
        'Missing information',
        'Enter a group name and description.',
      );
      return;
    }

    const duplicate = groups.some(
      (group) => group.name.toLowerCase() === name.toLowerCase(),
    );

    if (duplicate) {
      Alert.alert(
        'Group already exists',
        'Choose a different group name.',
      );
      return;
    }

    const newGroup: Group = {
      id: `group-${Date.now()}`,
      name,
      description,
      category: groupCategory,
      members: 1,
      activity: 'Newly created',
      joined: true,
    };

    setGroups((current) => [newGroup, ...current]);
    setCategory('All');
    setSearch('');
    setGroupName('');
    setGroupDescription('');
    setGroupCategory('Learning');
    setCreateVisible(false);
  };

  const renderGroup = ({ item }: { item: Group }) => (
    <View style={styles.groupCard}>
      <View style={styles.groupTop}>
        <View style={styles.groupIcon}>
          <Text style={styles.groupIconText}>
            {getCategoryCode(item.category)}
          </Text>
        </View>

        <View style={styles.groupIdentity}>
          <Text style={styles.groupName}>{item.name}</Text>
          <Text style={styles.groupMeta}>
            {item.category} · {formatMembers(item.members)} members
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            item.joined ? `Leave ${item.name}` : `Join ${item.name}`
          }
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
            {item.joined ? 'Joined' : 'Join'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.groupDescription}>{item.description}</Text>

      {item.video ? (
        <View style={styles.videoReference}>
          <Text style={styles.videoReferenceText}>
            Learning connection: {item.video}
          </Text>
        </View>
      ) : null}

      <View style={styles.groupFooter}>
        <Text style={styles.activityText}>{item.activity}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            Alert.alert(
              item.name,
              'The group detail page and group discussions will be connected to the community backend in the next implementation stage.',
            )
          }
        >
          <Text style={styles.openText}>View group →</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>‹</Text>
          </Pressable>

          <View style={styles.headerTitleArea}>
            <Text style={styles.headerTitle}>Groups</Text>
            <Text style={styles.headerSubtitle}>
              Learn together. Build together.
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            style={styles.createHeaderButton}
            onPress={() => setCreateVisible(true)}
          >
            <Text style={styles.createHeaderText}>＋ Create</Text>
          </Pressable>
        </View>

        <FlatList
          data={filteredGroups}
          keyExtractor={(item) => item.id}
          renderItem={renderGroup}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              <View style={styles.intro}>
                <Text style={styles.introTitle}>Find your people.</Text>
                <Text style={styles.introDescription}>
                  Join communities around knowledge, ideas, collaboration and
                  projects. Create a group when you have something worth
                  building together.
                </Text>
              </View>

              <View style={styles.searchBox}>
                <Text style={styles.searchIcon}>⌕</Text>
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search groups and topics..."
                  placeholderTextColor="#666666"
                  style={styles.searchInput}
                  returnKeyType="search"
                />
                {search.length > 0 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                    onPress={() => setSearch('')}
                  >
                    <Text style={styles.clearSearch}>Clear</Text>
                  </Pressable>
                ) : null}
              </View>

              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Categories</Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryList}
              >
                {CATEGORIES.map((item) => {
                  const active = category === item;

                  return (
                    <Pressable
                      key={item}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => setCategory(item)}
                      style={[
                        styles.categoryChip,
                        active && styles.activeCategoryChip,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          active && styles.activeCategoryText,
                        ]}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Your groups</Text>
                <Text style={styles.sectionCount}>
                  {joinedGroups.length} joined
                </Text>
              </View>

              {joinedGroups.length === 0 ? (
                <Text style={styles.helperText}>
                  You have not joined any groups yet.
                </Text>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.joinedList}
                >
                  {joinedGroups.map((group) => (
                    <Pressable
                      key={group.id}
                      style={styles.joinedCard}
                      onPress={() =>
                        Alert.alert(
                          group.name,
                          'Group discussions and messaging will be connected in the backend stage.',
                        )
                      }
                    >
                      <Text
                        style={styles.joinedCardName}
                        numberOfLines={1}
                      >
                        {group.name}
                      </Text>
                      <Text style={styles.joinedCardMeta}>
                        {formatMembers(group.members)} members
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              )}

              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Discover groups</Text>
                <Text style={styles.sectionCount}>
                  {filteredGroups.length} found
                </Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No groups found</Text>
              <Text style={styles.emptyDescription}>
                Try another search or category.
              </Text>
            </View>
          }
          ListFooterComponent={<View style={styles.listFooter} />}
        />

        <Modal
          visible={createVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setCreateVisible(false)}
        >
          <KeyboardAvoidingView
            style={styles.modalBackdrop}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.modalScrollContent}
            >
              <View style={styles.modalCard}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Create a group</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close create group"
                    onPress={() => setCreateVisible(false)}
                  >
                    <Text style={styles.closeText}>✕</Text>
                  </Pressable>
                </View>

                <Text style={styles.fieldLabel}>Group name</Text>
                <TextInput
                  value={groupName}
                  onChangeText={setGroupName}
                  placeholder="e.g. Future of AI"
                  placeholderTextColor="#666666"
                  style={styles.fieldInput}
                  maxLength={60}
                  returnKeyType="next"
                />

                <Text style={styles.fieldLabel}>Description</Text>
                <TextInput
                  value={groupDescription}
                  onChangeText={setGroupDescription}
                  placeholder="What will members learn or build together?"
                  placeholderTextColor="#666666"
                  style={[styles.fieldInput, styles.descriptionInput]}
                  multiline
                  textAlignVertical="top"
                  maxLength={300}
                />

                <Text style={styles.fieldLabel}>Category</Text>
                <View style={styles.modalCategories}>
                  {CATEGORIES.filter(
                    (item): item is ActualGroupCategory => item !== 'All',
                  ).map((item) => (
                    <Pressable
                      key={item}
                      accessibilityRole="button"
                      accessibilityState={{
                        selected: groupCategory === item,
                      }}
                      onPress={() => setGroupCategory(item)}
                      style={[
                        styles.modalCategory,
                        groupCategory === item &&
                          styles.modalCategoryActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.modalCategoryText,
                          groupCategory === item &&
                            styles.modalCategoryTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Pressable
                  accessibilityRole="button"
                  style={styles.submitButton}
                  onPress={createGroup}
                >
                  <Text style={styles.submitButtonText}>Create group</Text>
                </Pressable>

                <Text style={styles.modalNote}>
                  Group creation is currently a local UI interaction. Database
                  persistence and member permissions will be connected separately.
                </Text>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    minHeight: 70,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  backButton: {
    width: 34,
    height: 42,
    justifyContent: 'center',
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '300',
  },
  headerTitleArea: {
    flex: 1,
    marginLeft: 5,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#777777',
    fontSize: 11,
    marginTop: 3,
  },
  createHeaderButton: {
    borderWidth: 1,
    borderColor: '#555555',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  createHeaderText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 17,
    paddingTop: 20,
  },
  intro: {
    marginBottom: 19,
  },
  introTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  introDescription: {
    color: '#999999',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  searchBox: {
    height: 48,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 11,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIcon: {
    color: '#888888',
    fontSize: 24,
    marginRight: 9,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    paddingVertical: 0,
  },
  clearSearch: {
    color: '#AAAAAA',
    fontSize: 11,
    paddingLeft: 8,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 25,
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  sectionCount: {
    color: '#777777',
    fontSize: 11,
  },
  categoryList: {
    gap: 8,
    paddingRight: 10,
  },
  categoryChip: {
    borderWidth: 1,
    borderColor: '#303030',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: '#0B0B0B',
  },
  activeCategoryChip: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  categoryText: {
    color: '#AAAAAA',
    fontSize: 12,
  },
  activeCategoryText: {
    color: '#000000',
    fontWeight: '700',
  },
  joinedList: {
    gap: 9,
    paddingRight: 10,
  },
  joinedCard: {
    width: 175,
    padding: 13,
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 10,
    backgroundColor: '#101010',
  },
  joinedCardName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  joinedCardMeta: {
    color: '#777777',
    fontSize: 10,
    marginTop: 7,
  },
  helperText: {
    color: '#777777',
    fontSize: 12,
    paddingVertical: 8,
  },
  groupCard: {
    backgroundColor: '#0D0D0D',
    borderWidth: 1,
    borderColor: '#282828',
    borderRadius: 13,
    padding: 14,
    marginBottom: 11,
  },
  groupTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#1B1B1B',
    borderWidth: 1,
    borderColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupIconText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  groupIdentity: {
    flex: 1,
    marginLeft: 11,
  },
  groupName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  groupMeta: {
    color: '#777777',
    fontSize: 10,
    marginTop: 5,
  },
  joinButton: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  joinedButton: {
    backgroundColor: '#171717',
    borderWidth: 1,
    borderColor: '#444444',
  },
  joinButtonText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '700',
  },
  joinedButtonText: {
    color: '#FFFFFF',
  },
  groupDescription: {
    color: '#A0A0A0',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 13,
  },
  videoReference: {
    alignSelf: 'flex-start',
    marginTop: 11,
    paddingHorizontal: 9,
    paddingVertical: 6,
    backgroundColor: '#171717',
    borderRadius: 6,
  },
  videoReferenceText: {
    color: '#B0B0B0',
    fontSize: 10,
  },
  groupFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: '#242424',
  },
  activityText: {
    color: '#777777',
    fontSize: 10,
  },
  openText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 45,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  emptyDescription: {
    color: '#777777',
    fontSize: 12,
    marginTop: 7,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'flex-end',
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#101010',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: '#303030',
    padding: 20,
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 23,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },
  closeText: {
    color: '#AAAAAA',
    fontSize: 19,
    padding: 5,
  },
  fieldLabel: {
    color: '#CCCCCC',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  fieldInput: {
    minHeight: 45,
    backgroundColor: '#080808',
    borderWidth: 1,
    borderColor: '#303030',
    borderRadius: 9,
    paddingHorizontal: 12,
    color: '#FFFFFF',
    fontSize: 13,
  },
  descriptionInput: {
    height: 85,
    paddingTop: 12,
  },
  modalCategories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modalCategory: {
    borderWidth: 1,
    borderColor: '#383838',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  modalCategoryActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  modalCategoryText: {
    color: '#AAAAAA',
    fontSize: 11,
  },
  modalCategoryTextActive: {
    color: '#000000',
    fontWeight: '700',
  },
  submitButton: {
    height: 48,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '700',
  },
  modalNote: {
    color: '#666666',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 12,
    textAlign: 'center',
  },
  listFooter: {
    height: 32,
  },
});
