
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const SKILLS = [
  'Python',
  'Machine Learning',
  'Research',
  'Problem Solving',
  'Data Analysis',
  'Entrepreneurship',
];

const INTERESTS = [
  'Artificial Intelligence',
  'Quantum Physics',
  'Technology',
  'Innovation',
];

const PROJECTS = [
  {
    id: '1',
    title: 'AI Learning Assistant',
    description:
      'An experimental project exploring intelligent learning systems.',
    category: 'Artificial Intelligence',
    status: 'In progress',
  },
  {
    id: '2',
    title: 'Scientific Research Notes',
    description:
      'Collaborative collection of scientific concepts and discoveries.',
    category: 'Research',
    status: 'Published',
  },
];

const CONTRIBUTIONS = [
  {
    id: '1',
    title: 'Shared a machine learning resource',
    detail: 'AI Research Collective',
    time: '2 hours ago',
  },
  {
    id: '2',
    title: 'Published a project update',
    detail: 'Technology Builders',
    time: 'Yesterday',
  },
  {
    id: '3',
    title: 'Participated in a science discussion',
    detail: 'Physics Explorers',
    time: '3 days ago',
  },
];

const TABS = [
  'Projects',
  'Contributions',
  'Achievements',
] as const;

type ProfileTab = (typeof TABS)[number];

const ACHIEVEMENTS = [
  {
    id: '01',
    title: 'First Project',
    description: 'Published a project',
  },
  {
    id: '02',
    title: 'Collaborator',
    description: 'Worked with a team',
  },
  {
    id: '03',
    title: 'Knowledge Sharer',
    description: 'Shared useful resources',
  },
  {
    id: '04',
    title: 'Active Learner',
    description: 'Contributed to discussions',
  },
];

export default function CommunityMemberProfileScreen() {
  const router = useRouter();

  const [activeTab, setActiveTab] =
    useState<ProfileTab>('Projects');

  const [following, setFollowing] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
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

        <Text style={styles.headerTitle}>
          Community profile
        </Text>

        <Pressable
          style={styles.moreButton}
          accessibilityRole="button"
          accessibilityLabel="More profile options"
        >
          <Text style={styles.moreIcon}>•••</Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.profileSection}>
          <View style={styles.profileTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>AR</Text>
            </View>

            <View style={styles.profileIdentity}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>Aarav Rao</Text>

                <View style={styles.verified}>
                  <Text style={styles.verifiedText}>✓</Text>
                </View>
              </View>

              <Text style={styles.username}>
                @aarav.research
              </Text>

              <Text style={styles.memberType}>
                Community member
              </Text>
            </View>
          </View>

          <Text style={styles.bio}>
            Exploring artificial intelligence, scientific research and
            technology. Interested in turning ideas into meaningful projects.
          </Text>

          <Text style={styles.location}>
            India · Joined recently
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>18</Text>
              <Text style={styles.statLabel}>Contributions</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.stat}>
              <Text style={styles.statValue}>6</Text>
              <Text style={styles.statLabel}>Projects</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.stat}>
              <Text style={styles.statValue}>4</Text>
              <Text style={styles.statLabel}>Groups</Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <Pressable
              onPress={() => setFollowing(previous => !previous)}
              style={[
                styles.followButton,
                following && styles.followingButton,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: following }}
            >
              <Text
                style={[
                  styles.followButtonText,
                  following && styles.followingButtonText,
                ]}
              >
                {following ? 'Following' : 'Connect'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/community-group-chat')}
              style={styles.messageButton}
              accessibilityRole="button"
              accessibilityLabel="Message this member"
            >
              <Text style={styles.messageButtonText}>
                Message
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills</Text>

          <View style={styles.chipContainer}>
            {SKILLS.map(skill => (
              <View key={skill} style={styles.chip}>
                <Text style={styles.chipText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Interests</Text>

          <View style={styles.chipContainer}>
            {INTERESTS.map(interest => (
              <View key={interest} style={styles.interestChip}>
                <Text style={styles.chipText}>{interest}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Member activity
          </Text>

          <View style={styles.tabs}>
            {TABS.map(tab => {
              const selected = activeTab === tab;

              return (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={[
                    styles.tab,
                    selected && styles.selectedTab,
                  ]}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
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

          {activeTab === 'Projects' && (
            <View style={styles.activityList}>
              {PROJECTS.map(project => (
                <View
                  key={project.id}
                  style={styles.projectCard}
                >
                  <View style={styles.projectIcon}>
                    <Text style={styles.projectIconText}>◇</Text>
                  </View>

                  <View style={styles.projectContent}>
                    <Text style={styles.projectTitle}>
                      {project.title}
                    </Text>

                    <Text style={styles.projectDescription}>
                      {project.description}
                    </Text>

                    <Text style={styles.projectCategory}>
                      {project.category}
                    </Text>
                  </View>

                  <View style={styles.projectStatus}>
                    <Text style={styles.projectStatusText}>
                      {project.status}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'Contributions' && (
            <View style={styles.activityList}>
              {CONTRIBUTIONS.map(item => (
                <View
                  key={item.id}
                  style={styles.contributionCard}
                >
                  <View style={styles.contributionMarker} />

                  <View style={styles.contributionContent}>
                    <Text style={styles.contributionTitle}>
                      {item.title}
                    </Text>

                    <Text style={styles.contributionDetail}>
                      {item.detail}
                    </Text>

                    <Text style={styles.contributionTime}>
                      {item.time}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'Achievements' && (
            <View style={styles.achievementGrid}>
              {ACHIEVEMENTS.map(item => (
                <View
                  key={item.id}
                  style={styles.achievementCard}
                >
                  <Text style={styles.achievementNumber}>
                    {item.id}
                  </Text>

                  <Text style={styles.achievementTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.achievementDescription}>
                    {item.description}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Community groups
          </Text>

          <View style={styles.groupRow}>
            <View style={styles.groupIcon}>
              <Text style={styles.groupIconText}>AI</Text>
            </View>

            <View style={styles.groupContent}>
              <Text style={styles.groupName}>
                AI Research Collective
              </Text>

              <Text style={styles.groupDescription}>
                Research and collaboration
              </Text>
            </View>

            <Text style={styles.groupArrow}>›</Text>
          </View>

          <View style={styles.groupRow}>
            <View style={styles.groupIcon}>
              <Text style={styles.groupIconText}>PE</Text>
            </View>

            <View style={styles.groupContent}>
              <Text style={styles.groupName}>
                Physics Explorers
              </Text>

              <Text style={styles.groupDescription}>
                Science and discovery
              </Text>
            </View>

            <Text style={styles.groupArrow}>›</Text>
          </View>
        </View>

        <Text style={styles.footer}>
          UTVL Community · Learn, collaborate and create.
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
    height: 60,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  backButton: {
    width: 35,
    justifyContent: 'center',
  },
  backIcon: {
    color: '#FFFFFF',
    fontSize: 37,
  },
  headerTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  moreButton: {
    width: 35,
    alignItems: 'center',
  },
  moreIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    letterSpacing: 2,
  },
  content: {
    paddingHorizontal: 17,
    paddingBottom: 40,
  },
  profileSection: {
    paddingTop: 25,
    paddingBottom: 23,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 73,
    height: 73,
    borderRadius: 25,
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#454545',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
  },
  profileIdentity: {
    flex: 1,
    marginLeft: 15,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  verified: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  verifiedText: {
    color: '#000000',
    fontSize: 10,
    fontWeight: '800',
  },
  username: {
    color: '#999999',
    fontSize: 11,
    marginTop: 5,
  },
  memberType: {
    color: '#BBBBBB',
    fontSize: 10,
    marginTop: 5,
  },
  bio: {
    color: '#CCCCCC',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 20,
  },
  location: {
    color: '#777777',
    fontSize: 10,
    marginTop: 12,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 23,
    paddingVertical: 15,
    backgroundColor: '#101010',
    borderRadius: 13,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    color: '#888888',
    fontSize: 9,
    marginTop: 5,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#333333',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 19,
  },
  followButton: {
    flex: 1,
    height: 43,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  followingButton: {
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#444444',
  },
  followButtonText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '700',
  },
  followingButtonText: {
    color: '#FFFFFF',
  },
  messageButton: {
    flex: 1,
    height: 43,
    borderRadius: 10,
    backgroundColor: '#151515',
    borderWidth: 1,
    borderColor: '#393939',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    paddingTop: 24,
    paddingBottom: 21,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 15,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#171717',
    borderWidth: 1,
    borderColor: '#333333',
  },
  interestChip: {
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#454545',
  },
  chipText: {
    color: '#CCCCCC',
    fontSize: 10,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#303030',
    marginBottom: 15,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 9,
    marginRight: 7,
  },
  selectedTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#FFFFFF',
  },
  tabText: {
    color: '#777777',
    fontSize: 10,
    fontWeight: '600',
  },
  selectedTabText: {
    color: '#FFFFFF',
  },
  activityList: {
    gap: 10,
  },
  projectCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 12,
    padding: 12,
  },
  projectIcon: {
    width: 37,
    height: 37,
    borderRadius: 10,
    backgroundColor: '#252525',
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectIconText: {
    color: '#FFFFFF',
    fontSize: 23,
  },
  projectContent: {
    flex: 1,
    marginLeft: 11,
  },
  projectTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  projectDescription: {
    color: '#999999',
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  projectCategory: {
    color: '#BBBBBB',
    fontSize: 9,
    marginTop: 8,
  },
  projectStatus: {
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#252525',
    marginLeft: 5,
  },
  projectStatusText: {
    color: '#CCCCCC',
    fontSize: 8,
  },
  contributionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 13,
    backgroundColor: '#101010',
    borderRadius: 11,
  },
  contributionMarker: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginTop: 5,
    marginRight: 11,
  },
  contributionContent: {
    flex: 1,
  },
  contributionTitle: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  contributionDetail: {
    color: '#AAAAAA',
    fontSize: 10,
    marginTop: 5,
  },
  contributionTime: {
    color: '#666666',
    fontSize: 9,
    marginTop: 7,
  },
  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  achievementCard: {
    width: '48%',
    minHeight: 112,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 12,
    padding: 12,
  },
  achievementNumber: {
    color: '#777777',
    fontSize: 10,
    fontWeight: '700',
  },
  achievementTitle: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 12,
  },
  achievementDescription: {
    color: '#888888',
    fontSize: 9,
    lineHeight: 14,
    marginTop: 5,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  groupIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#222222',
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupIconText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  groupContent: {
    flex: 1,
    marginLeft: 12,
  },
  groupName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  groupDescription: {
    color: '#888888',
    fontSize: 10,
    marginTop: 5,
  },
  groupArrow: {
    color: '#AAAAAA',
    fontSize: 24,
  },
  footer: {
    color: '#666666',
    fontSize: 10,
    textAlign: 'center',
    paddingVertical: 25,
  },
});
