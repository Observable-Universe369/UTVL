
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

type Message = {
  id: string;
  sender: string;
  initials: string;
  text: string;
  time: string;
  mine?: boolean;
};

const INITIAL_MESSAGES: Message[] = [
  {
    id: '1',
    sender: 'Aarav',
    initials: 'AR',
    text: 'I finished the first part of our machine learning research.',
    time: '10:24',
  },
  {
    id: '2',
    sender: 'You',
    initials: 'YO',
    text: 'Great. Have you tested the model with a different dataset?',
    time: '10:26',
    mine: true,
  },
  {
    id: '3',
    sender: 'Maya',
    initials: 'MY',
    text: 'I can help with the dataset analysis. I have some useful resources.',
    time: '10:29',
  },
  {
    id: '4',
    sender: 'Aarav',
    initials: 'AR',
    text: 'That would be helpful. Let us share the results here before moving forward.',
    time: '10:32',
  },
];

export default function CommunityGroupChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ groupName?: string }>();

  const groupName = useMemo(
    () =>
      typeof params.groupName === 'string'
        ? params.groupName
        : 'AI Research Team',
    [params.groupName],
  );

  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [messageText, setMessageText] = useState('');

  const sendMessage = () => {
    const value = messageText.trim();

    if (!value) return;

    const newMessage: Message = {
      id: `${Date.now()}`,
      sender: 'You',
      initials: 'YO',
      text: value,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      mine: true,
    };

    setMessages(previous => [...previous, newMessage]);
    setMessageText('');
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const mine = Boolean(item.mine);

    return (
      <View
        style={[
          styles.messageRow,
          mine && styles.messageRowMine,
        ]}
      >
        {!mine && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.initials}</Text>
          </View>
        )}

        <View
          style={[
            styles.messageContent,
            mine && styles.messageContentMine,
          ]}
        >
          {!mine && (
            <Text style={styles.senderName}>{item.sender}</Text>
          )}

          <View
            style={[
              styles.messageBubble,
              mine && styles.myMessageBubble,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                mine && styles.myMessageText,
              ]}
            >
              {item.text}
            </Text>
          </View>

          <Text
            style={[
              styles.messageTime,
              mine && styles.myMessageTime,
            ]}
          >
            {item.time}
          </Text>
        </View>

        {mine && (
          <View style={styles.myAvatar}>
            <Text style={styles.avatarText}>YO</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityLabel="Go back"
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <View style={styles.groupIdentity}>
            <View style={styles.groupAvatar}>
              <Text style={styles.groupAvatarText}>AI</Text>
            </View>

            <View style={styles.headerText}>
              <Text style={styles.groupName} numberOfLines={1}>
                {groupName}
              </Text>
              <Text style={styles.groupStatus}>
                128 members · Group conversation
              </Text>
            </View>
          </View>

          <Pressable
            style={styles.moreButton}
            accessibilityLabel="More group options"
          >
            <Text style={styles.moreIcon}>•••</Text>
          </Pressable>
        </View>

        {/* Group context */}
        <View style={styles.contextBar}>
          <View style={styles.contextIndicator} />
          <Text style={styles.contextText}>
            Keep conversations useful, respectful and focused.
          </Text>
        </View>

        {/* Chat area */}
        <FlatList
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.dateDivider}>
              <View style={styles.dateLine} />
              <Text style={styles.dateText}>TODAY</Text>
              <View style={styles.dateLine} />
            </View>
          }
        />

        {/* Composer */}
        <View style={styles.composerArea}>
          <View style={styles.composer}>
            <TextInput
              value={messageText}
              onChangeText={setMessageText}
              placeholder="Write a message..."
              placeholderTextColor="#666666"
              style={styles.input}
              multiline
              maxLength={2000}
              textAlignVertical="center"
            />

            <Pressable
              onPress={sendMessage}
              disabled={!messageText.trim()}
              style={[
                styles.sendButton,
                !messageText.trim() && styles.sendButtonDisabled,
              ]}
              accessibilityLabel="Send message"
            >
              <Text style={styles.sendIcon}>↑</Text>
            </Pressable>
          </View>

          <Text style={styles.composerNote}>
            Messages are local previews until chat services are connected.
          </Text>
        </View>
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
    minHeight: 72,
    paddingHorizontal: 16,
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
  backIcon: {
    color: '#FFFFFF',
    fontSize: 38,
    lineHeight: 42,
  },
  groupIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  groupAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#202020',
    borderWidth: 1,
    borderColor: '#383838',
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupAvatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  headerText: {
    flex: 1,
    marginLeft: 11,
  },
  groupName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  groupStatus: {
    color: '#888888',
    fontSize: 11,
    marginTop: 4,
  },
  moreButton: {
    width: 36,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreIcon: {
    color: '#FFFFFF',
    fontSize: 17,
    letterSpacing: 2,
  },
  contextBar: {
    minHeight: 42,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#101010',
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  contextIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#A1A1A1',
    marginRight: 9,
  },
  contextText: {
    color: '#999999',
    fontSize: 11,
  },
  messageList: {
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 24,
    flexGrow: 1,
  },
  dateDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 17,
    gap: 12,
  },
  dateLine: {
    height: 1,
    flex: 1,
    backgroundColor: '#252525',
  },
  dateText: {
    color: '#777777',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 19,
  },
  messageRowMine: {
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#252525',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
    marginBottom: 15,
  },
  myAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 9,
    marginBottom: 15,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  messageContent: {
    maxWidth: '78%',
    alignItems: 'flex-start',
  },
  messageContentMine: {
    alignItems: 'flex-end',
  },
  senderName: {
    color: '#A1A1A1',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
    marginLeft: 3,
  },
  messageBubble: {
    backgroundColor: '#171717',
    borderWidth: 1,
    borderColor: '#292929',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 15,
    borderBottomLeftRadius: 4,
  },
  myMessageBubble: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 4,
  },
  messageText: {
    color: '#EAEAEA',
    fontSize: 13,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#111111',
  },
  messageTime: {
    color: '#666666',
    fontSize: 9,
    marginTop: 5,
    marginHorizontal: 3,
  },
  myMessageTime: {
    textAlign: 'right',
  },
  composerArea: {
    paddingHorizontal: 13,
    paddingTop: 11,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: '#252525',
    backgroundColor: '#080808',
  },
  composer: {
    minHeight: 49,
    maxHeight: 125,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#171717',
    borderWidth: 1,
    borderColor: '#303030',
    borderRadius: 15,
    paddingLeft: 14,
    paddingRight: 6,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    paddingTop: 12,
    paddingBottom: 12,
    maxHeight: 110,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: '#444444',
  },
  sendIcon: {
    color: '#000000',
    fontSize: 23,
    fontWeight: '700',
    lineHeight: 27,
  },
  composerNote: {
    color: '#666666',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 8,
  },
});
