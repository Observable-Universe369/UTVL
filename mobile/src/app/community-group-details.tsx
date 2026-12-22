
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

type Tab = "Overview" | "Discussions" | "Projects" | "Members";

type Discussion = {
  id: string;
  author: string;
  initials: string;
  time: string;
  title: string;
  content: string;
  likes: number;
  comments: number;
  source?: string;
  liked: boolean;
  saved: boolean;
};

const COLORS = {
  background: "#000000",
  surface: "#101010",
  surface2: "#171717",
  border: "#252525",
  white: "#FFFFFF",
  secondary: "#A1A1A1",
  muted: "#666666",
};

const INITIAL_DISCUSSIONS: Discussion[] = [
  {
    id: "1",
    author: "Alex Morgan",
    initials: "AM",
    time: "2 hours ago",
    title: "What makes a startup idea worth pursuing?",
    content:
      "After studying the fundamentals of entrepreneurship, I think the strongest ideas begin with a real problem. What frameworks do you use to evaluate an idea before building it?",
    likes: 24,
    comments: 8,
    source: "Startup Fundamentals — YC",
    liked: false,
    saved: false,
  },
  {
    id: "2",
    author: "Sarah Chen",
    initials: "SC",
    time: "5 hours ago",
    title: "Sharing my notes on market research",
    content:
      "I explored customer interviews, market sizing and competitor analysis. One thing I learned: assumptions are not evidence. Sharing this so we can discuss it.",
    likes: 17,
    comments: 4,
    source: "How to Talk to Users — Y Combinator",
    liked: false,
    saved: false,
  },
];

const MEMBERS = [
  { name: "Alex Morgan", role: "Group administrator", initials: "AM" },
  { name: "Sarah Chen", role: "Member", initials: "SC" },
  { name: "Daniel Wilson", role: "Member", initials: "DW" },
  { name: "Maya Patel", role: "Project contributor", initials: "MP" },
];

const PROJECTS = [
  {
    title: "Student Startup Research",
    description: "A collaborative study of early-stage startup opportunities.",
    members: 6,
    status: "In progress",
  },
  {
    title: "Market Analysis Toolkit",
    description: "Building a practical toolkit for understanding markets.",
    members: 4,
    status: "Planning",
  },
];

function Avatar({
  initials,
  size = 42,
}: {
  initials: string;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.avatarText, { fontSize: size * 0.32 }]}>
        {initials}
      </Text>
    </View>
  );
}

function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function DiscussionCard({
  item,
  onLike,
  onSave,
  onComment,
}: {
  item: Discussion;
  onLike: () => void;
  onSave: () => void;
  onComment: () => void;
}) {
  return (
    <View style={styles.discussionCard}>
      <View style={styles.discussionAuthorRow}>
        <Avatar initials={item.initials} size={38} />
        <View style={{ flex: 1 }}>
          <Text style={styles.authorName}>{item.author}</Text>
          <Text style={styles.mutedText}>{item.time}</Text>
        </View>
        <Pressable
          onPress={() =>
            Alert.alert("Discussion", "More discussion options will be connected later.")
          }
          hitSlop={10}
        >
          <Text style={styles.moreIcon}>•••</Text>
        </Pressable>
      </View>

      <Text style={styles.discussionTitle}>{item.title}</Text>
      <Text style={styles.discussionContent}>{item.content}</Text>

      {item.source ? (
        <View style={styles.sourceBox}>
          <Text style={styles.sourceLabel}>LEARNING SOURCE</Text>
          <Text style={styles.sourceText}>{item.source}</Text>
        </View>
      ) : null}

      <View style={styles.discussionActions}>
        <Pressable style={styles.actionButton} onPress={onLike}>
          <Text style={[styles.actionText, item.liked && styles.activeText]}>
            {item.liked ? "♥" : "♡"} {item.likes}
          </Text>
        </Pressable>
        <Pressable style={styles.actionButton} onPress={onComment}>
          <Text style={styles.actionText}>◯ {item.comments} comments</Text>
        </Pressable>
        <Pressable style={styles.actionButton} onPress={onSave}>
          <Text style={[styles.actionText, item.saved && styles.activeText]}>
            {item.saved ? "Saved" : "Save"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function CommunityGroupDetailsScreen() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [joined, setJoined] = useState(false);
  const [discussions, setDiscussions] =
    useState<Discussion[]>(INITIAL_DISCUSSIONS);
  const [draft, setDraft] = useState("");
  const [draftTitle, setDraftTitle] = useState("");

  const memberCount = joined ? 1250 : 1249;

  const tabs: Tab[] = ["Overview", "Discussions", "Projects", "Members"];

  const updateDiscussion = (
    id: string,
    update: Partial<Discussion>
  ) => {
    setDiscussions((current) =>
      current.map((item) =>
        item.id === id ? { ...item, ...update } : item
      )
    );
  };

  const publishDiscussion = () => {
    if (!draftTitle.trim() || !draft.trim()) {
      Alert.alert("Incomplete discussion", "Add a title and some content first.");
      return;
    }

    const newDiscussion: Discussion = {
      id: String(Date.now()),
      author: "You",
      initials: "YO",
      time: "Just now",
      title: draftTitle.trim(),
      content: draft.trim(),
      likes: 0,
      comments: 0,
      liked: false,
      saved: false,
    };

    setDiscussions((current) => [newDiscussion, ...current]);
    setDraft("");
    setDraftTitle("");
    setActiveTab("Discussions");
    Alert.alert("Published", "Your discussion has been added to this local preview.");
  };

  const openComments = (item: Discussion) => {
    Alert.alert(
      "Comments",
      `Comments for "${item.title}" will be available when the discussion backend is connected.`
    );
  };

  const discussionCount = discussions.length;

  const renderDiscussion = ({ item }: { item: Discussion }) => (
    <DiscussionCard
      item={item}
      onLike={() =>
        updateDiscussion(item.id, {
          liked: !item.liked,
          likes: item.likes + (item.liked ? -1 : 1),
        })
      }
      onSave={() => updateDiscussion(item.id, { saved: !item.saved })}
      onComment={() => openComments(item)}
    />
  );

  const overviewDiscussions = useMemo(
    () => discussions.slice(0, 2),
    [discussions]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <View style={styles.topBar}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <Text style={styles.topBarTitle}>Community</Text>

        <Pressable
          style={styles.topBarAction}
          onPress={() =>
            Alert.alert("Group options", "Group settings will be connected later.")
          }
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
          <View style={styles.coverPattern}>
            <Text style={styles.coverSymbol}>✳</Text>
            <Text style={styles.coverCaption}>LEARN · DISCUSS · BUILD</Text>
          </View>
          <View style={styles.coverBottom}>
            <Text style={styles.coverCategory}>BUSINESS & INNOVATION</Text>
          </View>
        </View>

        <View style={styles.groupInfo}>
          <View style={styles.groupTitleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.groupName}>Startup & Business Builders</Text>
              <Text style={styles.groupHandle}>Public learning community</Text>
            </View>
            <View style={styles.publicBadge}>
              <Text style={styles.publicBadgeText}>PUBLIC</Text>
            </View>
          </View>

          <Text style={styles.groupDescription}>
            A place for curious minds to explore entrepreneurship, discuss
            business ideas, share knowledge and collaborate on meaningful
            projects.
          </Text>

          <View style={styles.statsRow}>
            <View>
              <Text style={styles.statNumber}>
                {memberCount.toLocaleString("en-IN")}
              </Text>
              <Text style={styles.statLabel}>Members</Text>
            </View>
            <View style={styles.statDivider} />
            <View>
              <Text style={styles.statNumber}>{discussionCount}</Text>
              <Text style={styles.statLabel}>Discussions</Text>
            </View>
            <View style={styles.statDivider} />
            <View>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Projects</Text>
            </View>
          </View>

          <View style={styles.groupButtons}>
            <Pressable
              style={[styles.joinButton, joined && styles.joinedButton]}
              onPress={() => setJoined((value) => !value)}
            >
              <Text style={[styles.joinButtonText, joined && styles.joinedButtonText]}>
                {joined ? "Joined ✓" : "Join group +"}
              </Text>
            </Pressable>

            <Pressable
              style={styles.messageButton}
              onPress={() =>
                Alert.alert(
                  "Group chat",
                  "The group chat screen will be added as a separate screen."
                )
              }
            >
              <Text style={styles.messageButtonText}>Group chat</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.tabBar}>
          {tabs.map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeTab === "Overview" ? (
          <View style={styles.section}>
            <View style={styles.announcementCard}>
              <View style={styles.announcementHeader}>
                <Text style={styles.announcementLabel}>PINNED ANNOUNCEMENT</Text>
                <Text style={styles.pinIcon}>⌖</Text>
              </View>
              <Text style={styles.announcementTitle}>
                Welcome to the community.
              </Text>
              <Text style={styles.announcementText}>
                Share thoughtful ideas, credit your learning sources, respect
                different perspectives and collaborate constructively.
              </Text>
              <Text style={styles.announcementAuthor}>Group administrators</Text>
            </View>

            <SectionTitle
              title="Recent discussions"
              action="View all"
              onAction={() => setActiveTab("Discussions")}
            />

            {overviewDiscussions.map((item) => (
              <DiscussionCard
                key={item.id}
                item={item}
                onLike={() =>
                  updateDiscussion(item.id, {
                    liked: !item.liked,
                    likes: item.likes + (item.liked ? -1 : 1),
                  })
                }
                onSave={() => updateDiscussion(item.id, { saved: !item.saved })}
                onComment={() => openComments(item)}
              />
            ))}

            <SectionTitle
              title="Featured projects"
              action="View all"
              onAction={() => setActiveTab("Projects")}
            />

            {PROJECTS.slice(0, 1).map((project) => (
              <View key={project.title} style={styles.projectCard}>
                <View style={styles.projectIcon}>
                  <Text style={styles.projectIconText}>↗</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.projectTitle}>{project.title}</Text>
                  <Text style={styles.projectDescription}>
                    {project.description}
                  </Text>
                  <Text style={styles.projectMeta}>
                    {project.members} contributors · {project.status}
                  </Text>
                </View>
              </View>
            ))}

            <SectionTitle title="Group guidelines" />
            <View style={styles.guidelinesCard}>
              {[
                "Share knowledge with reliable sources.",
                "Keep discussions constructive and respectful.",
                "Give credit to original creators.",
                "Collaborate without spamming or self-promotion.",
              ].map((rule, index) => (
                <View style={styles.guidelineRow} key={rule}>
                  <Text style={styles.guidelineNumber}>0{index + 1}</Text>
                  <Text style={styles.guidelineText}>{rule}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {activeTab === "Discussions" ? (
          <View style={styles.section}>
            <SectionTitle title="Community discussions" />
            <View style={styles.composerCard}>
              <Text style={styles.composerHeading}>Start a discussion</Text>
              <TextInput
                style={styles.titleInput}
                value={draftTitle}
                onChangeText={setDraftTitle}
                placeholder="Give your discussion a title"
                placeholderTextColor={COLORS.muted}
                maxLength={120}
              />
              <TextInput
                style={styles.composerInput}
                value={draft}
                onChangeText={setDraft}
                placeholder="Share an idea, question or something you learned..."
                placeholderTextColor={COLORS.muted}
                multiline
                textAlignVertical="top"
                maxLength={2000}
              />
              <View style={styles.composerFooter}>
                <Text style={styles.characterCount}>{draft.length}/2000</Text>
                <Pressable style={styles.publishButton} onPress={publishDiscussion}>
                  <Text style={styles.publishButtonText}>Publish</Text>
                </Pressable>
              </View>
            </View>

            {discussions.map((item) => (
              <DiscussionCard
                key={item.id}
                item={item}
                onLike={() =>
                  updateDiscussion(item.id, {
                    liked: !item.liked,
                    likes: item.likes + (item.liked ? -1 : 1),
                  })
                }
                onSave={() => updateDiscussion(item.id, { saved: !item.saved })}
                onComment={() => openComments(item)}
              />
            ))}
          </View>
        ) : null}

        {activeTab === "Projects" ? (
          <View style={styles.section}>
            <SectionTitle title="Collaborative projects" />
            <Text style={styles.sectionDescription}>
              Work together, turn learning into practical outcomes and share
              your progress with the community.
            </Text>

            <Pressable
              style={styles.createProjectButton}
              onPress={() =>
                Alert.alert(
                  "Create project",
                  "Project creation will be connected in a later integration step."
                )
              }
            >
              <Text style={styles.createProjectText}>+ Create a project</Text>
            </Pressable>

            {PROJECTS.map((project) => (
              <View key={project.title} style={styles.projectCardLarge}>
                <View style={styles.projectCardTop}>
                  <View style={styles.projectIcon}>
                    <Text style={styles.projectIconText}>↗</Text>
                  </View>
                  <View style={styles.projectStatus}>
                    <Text style={styles.projectStatusText}>{project.status}</Text>
                  </View>
                </View>
                <Text style={styles.projectTitle}>{project.title}</Text>
                <Text style={styles.projectDescription}>
                  {project.description}
                </Text>
                <View style={styles.projectBottom}>
                  <Text style={styles.projectMeta}>
                    {project.members} contributors
                  </Text>
                  <Pressable
                    onPress={() =>
                      Alert.alert(
                        project.title,
                        "Project workspace will be connected later."
                      )
                    }
                  >
                    <Text style={styles.sectionAction}>View project →</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {activeTab === "Members" ? (
          <View style={styles.section}>
            <SectionTitle title="Group members" />
            <Text style={styles.sectionDescription}>
              People learning, sharing ideas and building together.
            </Text>

            <View style={styles.memberList}>
              {MEMBERS.map((member) => (
                <View key={member.name} style={styles.memberRow}>
                  <Avatar initials={member.initials} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{member.name}</Text>
                    <Text style={styles.memberRole}>{member.role}</Text>
                  </View>
                  <Pressable
                    style={styles.memberAction}
                    onPress={() =>
                      Alert.alert(
                        member.name,
                        "Member profile and messaging will be connected later."
                      )
                    }
                  >
                    <Text style={styles.memberActionText}>View</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.bottomNote}>
          <Text style={styles.bottomNoteText}>
            A space to learn, exchange ideas and build something valuable.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    height: 54,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 38,
    height: 38,
    justifyContent: "center",
  },
  backText: {
    color: COLORS.white,
    fontSize: 34,
    lineHeight: 38,
  },
  topBarTitle: {
    flex: 1,
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },
  topBarAction: {
    padding: 8,
  },
  moreIcon: {
    color: COLORS.secondary,
    fontSize: 17,
    letterSpacing: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 35,
  },
  cover: {
    height: 170,
    backgroundColor: "#171717",
    justifyContent: "space-between",
    overflow: "hidden",
  },
  coverPattern: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  coverSymbol: {
    color: "#FFFFFF",
    fontSize: 58,
    opacity: 0.9,
  },
  coverCaption: {
    color: "#A1A1A1",
    fontSize: 10,
    letterSpacing: 3,
    marginTop: 8,
  },
  coverBottom: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  coverCategory: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  groupInfo: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 18,
  },
  groupTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  groupName: {
    color: COLORS.white,
    fontSize: 23,
    lineHeight: 29,
    fontWeight: "800",
  },
  groupHandle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },
  publicBadge: {
    borderWidth: 1,
    borderColor: "#444444",
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  publicBadgeText: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },
  groupDescription: {
    color: "#B0B0B0",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 16,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 22,
    gap: 25,
  },
  statNumber: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "800",
  },
  statLabel: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
  groupButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
  },
  joinButton: {
    flex: 1,
    height: 46,
    borderRadius: 9,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  joinButtonText: {
    color: COLORS.background,
    fontWeight: "800",
    fontSize: 13,
  },
  joinedButton: {
    backgroundColor: "#252525",
    borderWidth: 1,
    borderColor: "#444444",
  },
  joinedButtonText: {
    color: COLORS.white,
  },
  messageButton: {
    flex: 1,
    height: 46,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  messageButtonText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: 13,
  },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: COLORS.white,
  },
  tabText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "600",
  },
  activeTabText: {
    color: COLORS.white,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 23,
  },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 8,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "800",
  },
  sectionAction: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "600",
  },
  announcementCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 26,
  },
  announcementHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  announcementLabel: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  pinIcon: {
    color: COLORS.secondary,
    fontSize: 19,
  },
  announcementTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 15,
  },
  announcementText: {
    color: "#AAAAAA",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
  announcementAuthor: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 14,
  },
  discussionCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 15,
    marginBottom: 13,
  },
  discussionAuthorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    backgroundColor: "#292929",
    borderWidth: 1,
    borderColor: "#414141",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: COLORS.white,
    fontWeight: "800",
  },
  authorName: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
  },
  mutedText: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 3,
  },
  discussionTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 21,
    marginTop: 16,
  },
  discussionContent: {
    color: "#B0B0B0",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 8,
  },
  sourceBox: {
    backgroundColor: "#191919",
    borderRadius: 7,
    padding: 11,
    marginTop: 13,
  },
  sourceLabel: {
    color: COLORS.muted,
    fontSize: 8,
    letterSpacing: 1.2,
    fontWeight: "800",
  },
  sourceText: {
    color: "#D0D0D0",
    fontSize: 11,
    marginTop: 5,
  },
  discussionActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 15,
    paddingTop: 13,
  },
  actionButton: {
    paddingVertical: 3,
  },
  actionText: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: "600",
  },
  activeText: {
    color: COLORS.white,
  },
  composerCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 17,
  },
  composerHeading: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 12,
  },
  titleInput: {
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    color: COLORS.white,
    fontSize: 12,
    marginBottom: 10,
  },
  composerInput: {
    minHeight: 100,
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    color: COLORS.white,
    fontSize: 12,
    lineHeight: 19,
  },
  composerFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  characterCount: {
    color: COLORS.muted,
    fontSize: 10,
  },
  publishButton: {
    backgroundColor: COLORS.white,
    borderRadius: 7,
    paddingHorizontal: 19,
    paddingVertical: 10,
  },
  publishButtonText: {
    color: COLORS.background,
    fontSize: 11,
    fontWeight: "800",
  },
  sectionDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 17,
  },
  projectCard: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    marginBottom: 12,
  },
  projectIcon: {
    width: 40,
    height: 40,
    backgroundColor: "#242424",
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  projectIconText: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "700",
  },
  projectTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  projectDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 6,
  },
  projectMeta: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 10,
  },
  projectCardLarge: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 15,
    marginBottom: 13,
  },
  projectCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  projectStatus: {
    borderWidth: 1,
    borderColor: "#383838",
    borderRadius: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  projectStatusText: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: "700",
  },
  projectBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 15,
    paddingTop: 12,
  },
  createProjectButton: {
    height: 45,
    borderWidth: 1,
    borderColor: "#555555",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },
  createProjectText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
  },
  guidelinesCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    paddingHorizontal: 14,
  },
  guidelineRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 13,
  },
  guidelineNumber: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "800",
  },
  guidelineText: {
    color: "#B8B8B8",
    fontSize: 11,
    flex: 1,
    lineHeight: 17,
  },
  memberList: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    paddingHorizontal: 13,
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  memberName: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
  },
  memberRole: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  memberAction: {
    borderWidth: 1,
    borderColor: "#393939",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  memberActionText: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: "700",
  },
  bottomNote: {
    paddingHorizontal: 25,
    paddingVertical: 30,
    alignItems: "center",
  },
  bottomNoteText: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: "center",
    lineHeight: 17,
  },
});
