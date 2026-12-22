
import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  Pressable,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

type Tab = 'Overview' | 'Discussions' | 'Projects' | 'Members';

const TABS: Tab[] = [
  'Overview',
  'Discussions',
  'Projects',
  'Members',
];

export default function CommunityGroupDetailsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('Overview');

  const renderEmptyState = (
    title: string,
    description: string,
    action?: string,
  ) => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Text style={styles.emptyIconText}>+</Text>
      </View>

      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>

      {action ? (
        <Pressable style={styles.emptyAction}>
          <Text style={styles.emptyActionText}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );

  const renderOverview = () => (
    <View style={styles.content}>
      <SectionHeader title="About this group" />

      <View style={styles.informationCard}>
        <Text style={styles.informationText}>
          Group description and purpose will appear here once
          the group's information is available.
        </Text>
      </View>

      <SectionHeader title="Announcements" />

      {renderEmptyState(
        'No announcements yet',
        'Important group updates and announcements will appear here.',
      )}

      <SectionHeader title="Recent discussions" />

      {renderEmptyState(
        'No discussions yet',
        'Discussions started by group members will appear here.',
        'Start a discussion',
      )}

      <SectionHeader title="Projects" />

      {renderEmptyState(
        'No projects yet',
        'Collaborative projects created within this group will appear here.',
        'Explore projects',
      )}

      <SectionHeader title="Group guidelines" />

      <View style={styles.informationCard}>
        <Text style={styles.informationText}>
          The group's guidelines will be displayed here.
          Members can use this section to understand the
          group's expectations and participation standards.
        </Text>
      </View>
    </View>
  );

  const renderDiscussions = () => (
    <View style={styles.content}>
      <View style={styles.sectionIntro}>
        <View style={styles.sectionIntroText}>
          <Text style={styles.sectionTitle}>Discussions</Text>
          <Text style={styles.sectionDescription}>
            Share ideas, ask questions and exchange knowledge.
          </Text>
        </View>
      </View>

      <Pressable style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>
          +  Create discussion
        </Text>
      </Pressable>

      {renderEmptyState(
        'No discussions available',
        'When members start conversations, they will appear here.',
      )}
    </View>
  );

  const renderProjects = () => (
    <View style={styles.content}>
      <View style={styles.sectionIntro}>
        <View style={styles.sectionIntroText}>
          <Text style={styles.sectionTitle}>Group projects</Text>
          <Text style={styles.sectionDescription}>
            Discover collaborative work and build together.
          </Text>
        </View>
      </View>

      <Pressable style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>
          +  Create project
        </Text>
      </Pressable>

      {renderEmptyState(
        'No projects available',
        'Projects created by this group will be displayed here.',
      )}
    </View>
  );

  const renderMembers = () => (
    <View style={styles.content}>
      <View style={styles.sectionIntro}>
        <View style={styles.sectionIntroText}>
          <Text style={styles.sectionTitle}>Group members</Text>
          <Text style={styles.sectionDescription}>
            Discover the people participating in this group.
          </Text>
        </View>
      </View>

      {renderEmptyState(
        'Member information unavailable',
        'The group's member directory will appear here when member data is connected.',
      )}
    </View>
  );

  const renderActiveContent = () => {
    switch (activeTab) {
      case 'Overview':
        return renderOverview();
      case 'Discussions':
        return renderDiscussions();
      case 'Projects':
        return renderProjects();
      case 'Members':
        return renderMembers();
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#000000"
      />

      <View style={styles.header}>
        <Pressable
          style={styles.headerButton}
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Community</Text>

        <Pressable
          style={styles.headerButton}
          hitSlop={12}
        >
          <Text style={styles.moreIcon}>•••</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cover}>
          <View style={styles.coverInner}>
            <Text style={styles.coverInitial}>G</Text>
          </View>
        </View>

        <View style={styles.groupInformation}>
          <View style={styles.groupTitleRow}>
            <View style={styles.groupTitleContainer}>
              <Text style={styles.groupName}>
                Community group
              </Text>

              <Text style={styles.groupSubtitle}>
                Group information
              </Text>
            </View>

            <View style={styles.visibilityBadge}>
              <Text style={styles.visibilityText}>
                Group
              </Text>
            </View>
          </View>

          <Text style={styles.groupDescription}>
            Group details, purpose and information will appear
            here when the selected group's data is available.
          </Text>

          <View style={styles.actionRow}>
            <Pressable style={styles.joinButton}>
              <Text style={styles.joinButtonText}>Join group</Text>
            </Pressable>

            <Pressable style={styles.chatButton}>
              <Text style={styles.chatButtonText}>Group chat</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.tabContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabScroll}
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab;

              return (
                <Pressable
                  key={tab}
                  style={[
                    styles.tab,
                    isActive && styles.activeTab,
                  ]}
                  onPress={() => setActiveTab(tab)}
                >
                  <Text
                    style={[
                      styles.tabText,
                      isActive && styles.activeTabText,
                    ]}
                  >
                    {tab}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {renderActiveContent()}

        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#202020',
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '300',
    marginTop: -4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  moreIcon: {
    color: '#FFFFFF',
    fontSize: 17,
    letterSpacing: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  cover: {
    height: 170,
    backgroundColor: '#151515',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverInner: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#252525',
    borderWidth: 1,
    borderColor: '#383838',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverInitial: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '600',
  },
  groupInformation: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#202020',
  },
  groupTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  groupTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  groupName: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '700',
  },
  groupSubtitle: {
    color: '#777777',
    fontSize: 12,
    marginTop: 5,
  },
  visibilityBadge: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333333',
  },
  visibilityText: {
    color: '#A1A1A1',
    fontSize: 11,
    fontWeight: '500',
  },
  groupDescription: {
    color: '#A1A1A1',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  joinButton: {
    flex: 1,
    height: 44,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
  },
  chatButton: {
    flex: 1,
    height: 44,
    borderRadius: 9,
    backgroundColor: '#171717',
    borderWidth: 1,
    borderColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  tabScroll: {
    paddingHorizontal: 12,
    gap: 22,
  },
  tab: {
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#FFFFFF',
  },
  tabText: {
    color: '#777777',
    fontSize: 13,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 22,
  },
  sectionHeader: {
    marginTop: 10,
    marginBottom: 13,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  sectionIntro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 17,
  },
  sectionIntroText: {
    flex: 1,
  },
  sectionDescription: {
    color: '#858585',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
  },
  informationCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#252525',
    marginBottom: 25,
  },
  informationText: {
    color: '#A1A1A1',
    fontSize: 13,
    lineHeight: 21,
  },
  primaryButton: {
    height: 45,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyState: {
    minHeight: 185,
    paddingHorizontal: 22,
    paddingVertical: 24,
    borderRadius: 13,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#242424',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },
  emptyIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#202020',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyIconText: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '300',
    marginTop: -2,
  },
  emptyTitle: {
    color: '#EDEDED',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyDescription: {
    color: '#777777',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 270,
  },
  emptyAction: {
    marginTop: 17,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#444444',
  },
  emptyActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  bottomSpace: {
    height: 30,
  },
});
