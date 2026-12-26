
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const CATEGORIES = [
  'AI & Machine Learning',
  'Science',
  'Technology',
  'Business',
  'Finance',
  'Mathematics',
  'Physics',
  'Entrepreneurship',
  'Creative Projects',
  'Other',
] as const;

const VISIBILITY = ['Public', 'Private'] as const;

type Category = (typeof CATEGORIES)[number];
type Visibility = (typeof VISIBILITY)[number];

export default function CommunityCreateGroupScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>(
    'AI & Machine Learning',
  );
  const [visibility, setVisibility] = useState<Visibility>('Public');
  const [purpose, setPurpose] = useState('');
  const [rules, setRules] = useState('');
  const [approvalRequired, setApprovalRequired] = useState(false);

  const handlePreview = () => {
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      Alert.alert('Group name required', 'Enter a name for your group.');
      return;
    }

    if (!trimmedDescription) {
      Alert.alert(
        'Description required',
        'Add a description before previewing your group.',
      );
      return;
    }

    Alert.alert(
      'Group preview',
      [
        `Name: ${trimmedName}`,
        `Category: ${category}`,
        `Visibility: ${visibility}`,
        `Membership approval: ${approvalRequired ? 'Required' : 'Not required'}`,
        '',
        'This is a preview. Group creation is not connected yet.',
      ].join('\n'),
    );
  };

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

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Create a group</Text>
          <Text style={styles.headerSubtitle}>
            Build a space for meaningful collaboration
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.coverSection}>
          <View style={styles.coverPreview}>
            <View style={styles.coverIcon}>
              <Text style={styles.coverIconText}>＋</Text>
            </View>
            <Text style={styles.coverTitle}>Add group cover</Text>
            <Text style={styles.coverSubtitle}>
              A visual identity for your community
            </Text>
            <Text style={styles.coverHint}>
              Image upload can be connected later
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Group information</Text>

          <Text style={styles.label}>Group name *</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Give your group a meaningful name"
            placeholderTextColor="#666666"
            style={styles.input}
            maxLength={60}
            accessibilityLabel="Group name"
          />
          <Text style={styles.counter}>{name.length}/60</Text>

          <Text style={styles.label}>Description *</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="What is this group about?"
            placeholderTextColor="#666666"
            style={[styles.input, styles.multiline]}
            multiline
            textAlignVertical="top"
            maxLength={300}
            accessibilityLabel="Group description"
          />
          <Text style={styles.counter}>{description.length}/300</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose a category</Text>
          <Text style={styles.sectionDescription}>
            Help members discover your group.
          </Text>

          <View style={styles.categoryGrid}>
            {CATEGORIES.map(item => {
              const selected = category === item;

              return (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[
                    styles.categoryChip,
                    selected && styles.categoryChipSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selected && styles.categoryTextSelected,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Group purpose</Text>
          <Text style={styles.sectionDescription}>
            Define what members will learn, discuss or build together.
          </Text>

          <TextInput
            value={purpose}
            onChangeText={setPurpose}
            placeholder="Example: Research machine learning, share resources and build real projects together."
            placeholderTextColor="#666666"
            style={[styles.input, styles.purposeInput]}
            multiline
            textAlignVertical="top"
            maxLength={500}
            accessibilityLabel="Group purpose"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Group visibility</Text>
          <Text style={styles.sectionDescription}>
            Decide who can discover and access your group.
          </Text>

          <View style={styles.visibilityOptions}>
            {VISIBILITY.map(item => {
              const selected = visibility === item;
              const isPublic = item === 'Public';

              return (
                <Pressable
                  key={item}
                  onPress={() => setVisibility(item)}
                  style={[
                    styles.visibilityCard,
                    selected && styles.visibilityCardSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <View style={styles.visibilityTop}>
                    <Text style={styles.visibilityIcon}>
                      {isPublic ? '◎' : '◈'}
                    </Text>
                    <View
                      style={[
                        styles.radio,
                        selected && styles.radioSelected,
                      ]}
                    >
                      {selected && <View style={styles.radioDot} />}
                    </View>
                  </View>

                  <Text style={styles.visibilityTitle}>{item}</Text>
                  <Text style={styles.visibilityDescription}>
                    {isPublic
                      ? 'Anyone can discover this group.'
                      : 'Access is restricted to invited members.'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Membership settings</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>
                Require approval to join
              </Text>
              <Text style={styles.settingDescription}>
                Review membership requests before accepting them.
              </Text>
            </View>

            <Switch
              value={approvalRequired}
              onValueChange={setApprovalRequired}
              trackColor={{ false: '#383838', true: '#A1A1A1' }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Require approval to join"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Community guidelines</Text>
          <Text style={styles.sectionDescription}>
            Set expectations for respectful and productive collaboration.
          </Text>

          <TextInput
            value={rules}
            onChangeText={setRules}
            placeholder={'1. Respect every member\n2. Share useful knowledge\n3. Keep discussions constructive'}
            placeholderTextColor="#666666"
            style={[styles.input, styles.rulesInput]}
            multiline
            textAlignVertical="top"
            maxLength={1000}
            accessibilityLabel="Community guidelines"
          />
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Before creating</Text>
          <Text style={styles.noticeText}>
            A strong group has a clear purpose, useful discussions and
            respectful members. You can refine these details later.
          </Text>
        </View>

        <Pressable
          style={styles.createButton}
          onPress={handlePreview}
          accessibilityRole="button"
        >
          <Text style={styles.createButtonText}>Preview group</Text>
          <Text style={styles.createArrow}>→</Text>
        </Pressable>

        <Text style={styles.footerNote}>
          Interface preview only · Group creation is not connected.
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
    paddingHorizontal: 17,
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
    fontSize: 38,
    color: '#FFFFFF',
  },
  headerText: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    color: '#888888',
    fontSize: 11,
    marginTop: 4,
  },
  content: {
    padding: 17,
    paddingBottom: 40,
  },
  coverSection: {
    marginBottom: 27,
  },
  coverPreview: {
    minHeight: 175,
    borderRadius: 17,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#454545',
    backgroundColor: '#101010',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#252525',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  coverIconText: {
    fontSize: 25,
    color: '#FFFFFF',
  },
  coverTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  coverSubtitle: {
    color: '#999999',
    fontSize: 11,
    marginTop: 5,
  },
  coverHint: {
    color: '#666666',
    fontSize: 9,
    marginTop: 10,
  },
  section: {
    marginBottom: 29,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  sectionDescription: {
    color: '#888888',
    fontSize: 11,
    lineHeight: 17,
    marginBottom: 14,
  },
  label: {
    color: '#D5D5D5',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 9,
  },
  input: {
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    borderRadius: 11,
    color: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 13,
    minHeight: 49,
  },
  multiline: {
    minHeight: 100,
    paddingTop: 13,
  },
  counter: {
    color: '#666666',
    fontSize: 10,
    textAlign: 'right',
    marginTop: 6,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginTop: 5,
  },
  categoryChip: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#303030',
    borderRadius: 20,
  },
  categoryChipSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  categoryText: {
    color: '#B0B0B0',
    fontSize: 11,
  },
  categoryTextSelected: {
    color: '#000000',
    fontWeight: '700',
  },
  purposeInput: {
    minHeight: 115,
    lineHeight: 19,
  },
  visibilityOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  visibilityCard: {
    flex: 1,
    minHeight: 145,
    padding: 13,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#303030',
    borderRadius: 13,
  },
  visibilityCardSelected: {
    borderColor: '#FFFFFF',
  },
  visibilityTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  visibilityIcon: {
    color: '#FFFFFF',
    fontSize: 24,
  },
  radio: {
    width: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#777777',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: '#FFFFFF',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  visibilityTitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  visibilityDescription: {
    color: '#888888',
    fontSize: 10,
    lineHeight: 16,
    marginTop: 6,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  settingText: {
    flex: 1,
    paddingRight: 12,
  },
  settingTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  settingDescription: {
    color: '#888888',
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  rulesInput: {
    minHeight: 125,
    lineHeight: 20,
  },
  notice: {
    padding: 15,
    borderRadius: 12,
    backgroundColor: '#101010',
    borderWidth: 1,
    borderColor: '#292929',
    marginBottom: 22,
  },
  noticeTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  noticeText: {
    color: '#999999',
    fontSize: 11,
    lineHeight: 18,
  },
  createButton: {
    height: 53,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '700',
  },
  createArrow: {
    color: '#000000',
    fontSize: 20,
    marginLeft: 9,
  },
  footerNote: {
    color: '#666666',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 13,
  },
});
