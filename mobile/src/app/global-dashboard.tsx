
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

const CREATORS = [
  {
    rank: '01',
    initials: 'AR',
    name: 'Aarav Rao',
    specialty: 'AI Research',
    contributions: '128 contributions',
    score: '9,840',
  },
  {
    rank: '02',
    initials: 'MS',
    name: 'Maya Sharma',
    specialty: 'Scientific Learning',
    contributions: '104 contributions',
    score: '9,210',
  },
  {
    rank: '03',
    initials: 'RK',
    name: 'Rohan Kumar',
    specialty: 'Technology',
    contributions: '96 contributions',
    score: '8,760',
  },
];

const PROJECTS = [
  {
    initials: 'AI',
    title: 'Open AI Learning Initiative',
    category: 'Artificial Intelligence',
    description: 'Collaborative work to make AI knowledge more accessible.',
    contributors: '24 contributors',
    status: 'Active',
  },
  {
    initials: 'SC',
    title: 'Scientific Discovery Archive',
    category: 'Science & Research',
    description: 'A collaborative collection of research and scientific ideas.',
    contributors: '18 contributors',
    status: 'Growing',
  },
  {
    initials: 'FT',
    title: 'Future Technology Lab',
    category: 'Technology',
    description: 'Exploring emerging technologies through practical projects.',
    contributors: '15 contributors',
    status: 'Active',
  },
];

const COMPANIES = [
  {
    initials: 'NX',
    name: 'Nexora Technologies',
    category: 'Technology',
    opportunity: 'Innovation Challenge',
    description: 'Explore real-world technology problems and submit solutions.',
  },
  {
    initials: 'OR',
    name: 'Orbit Research',
    category: 'Research',
    opportunity: 'Research Collaboration',
    description: 'Discover opportunities to contribute to research initiatives.',
  },
  {
    initials: 'VL',
    name: 'Vertex Labs',
    category: 'Artificial Intelligence',
    opportunity: 'AI Project Opportunity',
    description: 'Showcase practical AI projects and innovative ideas.',
  },
];

const ACTIVITY = [
  {
    title: 'New collaborative project',
    detail: 'Open AI Learning Initiative',
    time: 'Recently',
  },
  {
    title: 'Creator achievement',
    detail: 'Scientific Learning community',
    time: 'Today',
  },
  {
    title: 'New opportunity published',
    detail: 'Innovation Challenge',
    time: 'Today',
  },
];

export default function CommunityGlobalDashboardScreen() {
  const router = useRouter();
  const [activePeriod, setActivePeriod] = useState('Monthly');
  const [activeSection, setActiveSection] = useState('Overview');

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>

        <View style={styles.headerContent}>
          <Text style={styles.eyebrow}>UTVL COMMUNITY</Text>
          <Text style={styles.headerTitle}>Global dashboard</Text>
        </View>

        <View style={styles.globalBadge}>
          <Text style={styles.globalBadgeText}>GLOBAL</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Global introduction */}
        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>A WORLD OF IDEAS</Text>
          <Text style={styles.heroTitle}>
            Knowledge creates possibilities.
          </Text>
          <Text style={styles.heroDescription}>
            Discover the people, projects, teams and innovations
            shaping the UTVL Community.
          </Text>

          <View style={styles.heroFooter}>
            <View style={styles.liveIndicator} />
            <Text style={styles.heroFooterText}>
              Global community overview
            </Text>
          </View>
        </View>

        {/* Navigation */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sectionTabs}
        >
          {['Overview', 'Creators', 'Projects', 'Companies'].map(tab => {
            const selected = activeSection === tab;

            return (
              <Pressable
                key={tab}
                onPress={() => setActiveSection(tab)}
                style={[
                  styles.sectionTab,
                  selected && styles.sectionTabSelected,
                ]}
              >
                <Text
                  style={[
                    styles.sectionTabText,
                    selected && styles.sectionTabTextSelected,
                  ]}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {activeSection === 'Overview' && (
          <>
            {/* Global statistics */}
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Community at a glance</Text>
              <Text style={styles.sectionSubtitle}>
                Illustrative dashboard statistics
              </Text>
            </View>

            <View style={styles.statsGrid}>
              {[
                ['128K+', 'Members'],
                ['8.4K', 'Creators'],
                ['3.2K', 'Projects'],
                ['640+', 'Communities'],
              ].map(([value, label]) => (
                <View key={label} style={styles.statCard}>
                  <Text style={styles.statValue}>{value}</Text>
                  <Text style={styles.statLabel}>{label}</Text>
                </View>
              ))}
            </View>

            {/* Top creators */}
            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionTitle}>Leading contributors</Text>
                <Text style={styles.sectionSubtitle}>
                  Recognizing valuable community contributions
                </Text>
              </View>
              <Text style={styles.sectionLink}>TOP CREATORS</Text>
            </View>

            {CREATORS.slice(0, 3).map(creator => (
              <View key={creator.rank} style={styles.creatorCard}>
                <Text style={styles.creatorRank}>{creator.rank}</Text>

                <View style={styles.creatorAvatar}>
                  <Text style={styles.creatorAvatarText}>
                    {creator.initials}
                  </Text>
                </View>

                <View style={styles.creatorInfo}>
                  <Text style={styles.creatorName}>{creator.name}</Text>
                  <Text style={styles.creatorSpecialty}>
                    {creator.specialty}
                  </Text>
                  <Text style={styles.creatorContributions}>
                    {creator.contributions}
                  </Text>
                </View>

                <View style={styles.creatorScoreContainer}>
                  <Text style={styles.creatorScore}>{creator.score}</Text>
                  <Text style={styles.scoreLabel}>POINTS</Text>
                </View>
              </View>
            ))}

            {/* Projects */}
            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionTitle}>Featured innovations</Text>
                <Text style={styles.sectionSubtitle}>
                  Projects built through collaboration
                </Text>
              </View>
            </View>

            {PROJECTS.slice(0, 2).map(project => (
              <ProjectCard key={project.title} project={project} />
            ))}

            {/* Companies */}
            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionTitle}>
                  Opportunities from companies
                </Text>
                <Text style={styles.sectionSubtitle}>
                  Discover organizations supporting innovation
                </Text>
              </View>
            </View>

            {COMPANIES.slice(0, 2).map(company => (
              <CompanyCard key={company.name} company={company} />
            ))}

            {/* Activity */}
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Global activity</Text>
            </View>

            <View style={styles.activityContainer}>
              {ACTIVITY.map((item, index) => (
                <View key={item.title} style={styles.activityItem}>
                  <View style={styles.activityMarkerContainer}>
                    <View style={styles.activityMarker} />
                    {index !== ACTIVITY.length - 1 && (
                      <View style={styles.activityLine} />
                    )}
                  </View>

                  <View style={styles.activityContent}>
                    <Text style={styles.activityTitle}>{item.title}</Text>
                    <Text style={styles.activityDetail}>{item.detail}</Text>
                    <Text style={styles.activityTime}>{item.time}</Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {activeSection === 'Creators' && (
          <>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Community creators</Text>
              <Text style={styles.sectionSubtitle}>
                Sample contributor rankings
              </Text>
            </View>

            <View style={styles.periodSelector}>
              {['Weekly', 'Monthly', 'All time'].map(period => (
                <Pressable
                  key={period}
                  onPress={() => setActivePeriod(period)}
                  style={[
                    styles.periodButton,
                    activePeriod === period && styles.periodButtonSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.periodText,
                      activePeriod === period && styles.periodTextSelected,
                    ]}
                  >
                    {period}
                  </Text>
                </Pressable>
              ))}
            </View>

            {CREATORS.map(creator => (
              <View key={creator.rank} style={styles.creatorCard}>
                <Text style={styles.creatorRank}>{creator.rank}</Text>
                <View style={styles.creatorAvatar}>
                  <Text style={styles.creatorAvatarText}>
                    {creator.initials}
                  </Text>
                </View>
                <View style={styles.creatorInfo}>
                  <Text style={styles.creatorName}>{creator.name}</Text>
                  <Text style={styles.creatorSpecialty}>
                    {creator.specialty}
                  </Text>
                  <Text style={styles.creatorContributions}>
                    {creator.contributions}
                  </Text>
                </View>
                <View style={styles.creatorScoreContainer}>
                  <Text style={styles.creatorScore}>{creator.score}</Text>
                  <Text style={styles.scoreLabel}>POINTS</Text>
                </View>
              </View>
            ))}
          </>
        )}

        {activeSection === 'Projects' && (
          <>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Community projects</Text>
              <Text style={styles.sectionSubtitle}>
                Ideas becoming collaborative outcomes
              </Text>
            </View>

            {PROJECTS.map(project => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </>
        )}

        {activeSection === 'Companies' && (
          <>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Company opportunities</Text>
              <Text style={styles.sectionSubtitle}>
                Discover innovation and collaboration opportunities
              </Text>
            </View>

            <View style={styles.companyNotice}>
              <Text style={styles.companyNoticeTitle}>
                Discover meaningful opportunities
              </Text>
              <Text style={styles.companyNoticeText}>
                Explore organizations, challenges and opportunities
                to showcase skills and project achievements.
              </Text>
            </View>

            {COMPANIES.map(company => (
              <CompanyCard key={company.name} company={company} />
            ))}
          </>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>UTVL COMMUNITY</Text>
          <Text style={styles.footerText}>
            Discover knowledge. Explore ideas. Build your future.
          </Text>
          <Text style={styles.disclaimer}>
            All names, rankings, statistics and opportunities shown here
            are illustrative sample content, not live platform data.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProjectCard({ project }: { project: (typeof PROJECTS)[number] }) {
  return (
    <View style={styles.projectCard}>
      <View style={styles.projectTop}>
        <View style={styles.projectIcon}>
          <Text style={styles.projectIconText}>{project.initials}</Text>
        </View>
        <View style={styles.projectStatus}>
          <Text style={styles.projectStatusText}>{project.status}</Text>
        </View>
      </View>

      <Text style={styles.projectTitle}>{project.title}</Text>
      <Text style={styles.projectCategory}>{project.category}</Text>
      <Text style={styles.projectDescription}>{project.description}</Text>

      <View style={styles.projectFooter}>
        <Text style={styles.projectContributors}>
          {project.contributors}
        </Text>
        <Text style={styles.projectArrow}>→</Text>
      </View>
    </View>
  );
}

function CompanyCard({
  company,
}: {
  company: (typeof COMPANIES)[number];
}) {
  return (
    <View style={styles.companyCard}>
      <View style={styles.companyTop}>
        <View style={styles.companyIdentity}>
          <View style={styles.companyIcon}>
            <Text style={styles.companyIconText}>
              {company.initials}
            </Text>
          </View>

          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>{company.name}</Text>
            <Text style={styles.companyCategory}>
              {company.category}
            </Text>
          </View>
        </View>

        <Text style={styles.companyArrow}>↗</Text>
      </View>

      <View style={styles.opportunityTag}>
        <Text style={styles.opportunityTagText}>
          {company.opportunity}
        </Text>
      </View>

      <Text style={styles.companyDescription}>
        {company.description}
      </Text>

      <Text style={styles.companyAction}>
        Explore opportunity →
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    height: 66,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  backButton: {
    width: 32,
  },
  backIcon: {
    color: '#FFFFFF',
    fontSize: 36,
  },
  headerContent: {
    flex: 1,
    marginLeft: 8,
  },
  eyebrow: {
    color: '#777777',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 3,
  },
  globalBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    backgroundColor: '#202020',
    borderRadius: 6,
  },
  globalBadgeText: {
    color: '#CCCCCC',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
  },
  content: {
    paddingHorizontal: 17,
    paddingBottom: 35,
  },
  hero: {
    padding: 20,
    marginTop: 17,
    borderRadius: 16,
    backgroundColor: '#111111',
    borderWidth: 1,
    borderColor: '#303030',
  },
  heroEyebrow: {
    color: '#999999',
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '800',
    marginTop: 12,
    maxWidth: 280,
  },
  heroDescription: {
    color: '#AAAAAA',
    fontSize: 11,
    lineHeight: 19,
    marginTop: 10,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  liveIndicator: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
  },
  heroFooterText: {
    color: '#888888',
    fontSize: 9,
  },
  sectionTabs: {
    gap: 9,
    paddingVertical: 17,
  },
  sectionTab: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: '#303030',
  },
  sectionTabSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  sectionTabText: {
    color: '#AAAAAA',
    fontSize: 10,
    fontWeight: '600',
  },
  sectionTabTextSelected: {
    color: '#000000',
  },
  sectionHeading: {
    marginTop: 19,
    marginBottom: 13,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: '#777777',
    fontSize: 10,
    marginTop: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48%',
    minHeight: 88,
    justifyContent: 'center',
    paddingHorizontal: 14,
    backgroundColor: '#101010',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#292929',
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: '#888888',
    fontSize: 10,
    marginTop: 6,
  },
  sectionLink: {
    color: '#AAAAAA',
    fontSize: 8,
    letterSpacing: 1,
    marginTop: 8,
  },
  creatorCard: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    marginBottom: 9,
    backgroundColor: '#101010',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#292929',
  },
  creatorRank: {
    color: '#777777',
    fontSize: 12,
    fontWeight: '700',
    width: 26,
  },
  creatorAvatar: {
    width: 41,
    height: 41,
    borderRadius: 13,
    backgroundColor: '#282828',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorAvatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  creatorInfo: {
    flex: 1,
    marginLeft: 11,
  },
  creatorName: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  creatorSpecialty: {
    color: '#AAAAAA',
    fontSize: 9,
    marginTop: 4,
  },
  creatorContributions: {
    color: '#666666',
    fontSize: 8,
    marginTop: 4,
  },
  creatorScoreContainer: {
    alignItems: 'flex-end',
  },
  creatorScore: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  scoreLabel: {
    color: '#777777',
    fontSize: 7,
    marginTop: 4,
  },
  projectCard: {
    padding: 14,
    marginBottom: 11,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 13,
  },
  projectTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  projectIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: '#252525',
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectIconText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  projectStatus: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#252525',
  },
  projectStatusText: {
    color: '#CCCCCC',
    fontSize: 8,
  },
  projectTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 13,
  },
  projectCategory: {
    color: '#999999',
    fontSize: 9,
    marginTop: 5,
  },
  projectDescription: {
    color: '#AAAAAA',
    fontSize: 10,
    lineHeight: 17,
    marginTop: 10,
  },
  projectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: '#292929',
  },
  projectContributors: {
    color: '#888888',
    fontSize: 9,
  },
  projectArrow: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  companyNotice: {
    padding: 15,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#303030',
    borderRadius: 12,
    marginBottom: 13,
  },
  companyNoticeTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  companyNoticeText: {
    color: '#999999',
    fontSize: 10,
    lineHeight: 17,
    marginTop: 7,
  },
  companyCard: {
    padding: 14,
    marginBottom: 11,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 13,
  },
  companyTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  companyIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  companyIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: '#252525',
    alignItems: 'center',
    justifyContent: 'center',
  },
  companyIconText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  companyInfo: {
    marginLeft: 11,
    flex: 1,
  },
  companyName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  companyCategory: {
    color: '#888888',
    fontSize: 9,
    marginTop: 5,
  },
  companyArrow: {
    color: '#FFFFFF',
    fontSize: 18,
  },
  opportunityTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#252525',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 13,
  },
  opportunityTagText: {
    color: '#CCCCCC',
    fontSize: 9,
  },
  companyDescription: {
    color: '#AAAAAA',
    fontSize: 10,
    lineHeight: 17,
    marginTop: 10,
  },
  companyAction: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 13,
  },
  activityContainer: {
    padding: 14,
    backgroundColor: '#101010',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#292929',
  },
  activityItem: {
    flexDirection: 'row',
    minHeight: 68,
  },
  activityMarkerContainer: {
    width: 17,
    alignItems: 'center',
  },
  activityMarker: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginTop: 4,
  },
  activityLine: {
    width: 1,
    flex: 1,
    backgroundColor: '#393939',
    marginVertical: 4,
  },
  activityContent: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 15,
  },
  activityTitle: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  activityDetail: {
    color: '#999999',
    fontSize: 9,
    marginTop: 5,
  },
  activityTime: {
    color: '#666666',
    fontSize: 8,
    marginTop: 5,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#111111',
    borderRadius: 9,
    padding: 4,
    marginBottom: 15,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 7,
  },
  periodButtonSelected: {
    backgroundColor: '#FFFFFF',
  },
  periodText: {
    color: '#AAAAAA',
    fontSize: 10,
  },
  periodTextSelected: {
    color: '#000000',
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 34,
    paddingBottom: 15,
  },
  footerTitle: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  footerText: {
    color: '#888888',
    fontSize: 9,
    marginTop: 8,
  },
  disclaimer: {
    color: '#555555',
    fontSize: 8,
    textAlign: 'center',
    lineHeight: 14,
    marginTop: 12,
    paddingHorizontal: 10,
  },
});
