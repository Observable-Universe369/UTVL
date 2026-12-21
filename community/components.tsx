import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from 'react-native';

import Animated, {
  cancelAnimation,
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

// --------------------------------------------------
// DESIGN SYSTEM
// --------------------------------------------------

const COLORS = {
  background: '#000000',
  surface: '#0A0A0A',
  elevated: '#111111',
  border: '#222222',
  text: '#FFFFFF',
  secondary: '#A0A0A0',
  muted: '#666666',
  accent: '#FFFFFF',
};

// --------------------------------------------------
// SHARED TYPES
// --------------------------------------------------

export type CommunityCategory = {
  id: string;
  name: string;
};

export type CommunityData = {
  id: string;
  name: string;
  description: string;
  category: string;
  members: number;
  isJoined?: boolean;
};

export type DiscussionData = {
  id: string;
  author: string;
  community: string;
  time: string;
  title: string;
  content: string;
  replies: number;
  reactions: number;
  isLiked?: boolean;
  isSaved?: boolean;
};

// --------------------------------------------------
// SECTION HEADER
// --------------------------------------------------

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>

      {actionLabel && onAction && (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

// --------------------------------------------------
// COMMUNITY SEARCH
// --------------------------------------------------

type SearchFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
};

export function CommunitySearch({
  value,
  onChangeText,
  placeholder = 'Search discussions, communities...',
}: SearchFieldProps) {
  return (
    <View style={styles.searchContainer}>
      <Text style={styles.searchIcon}>⌕</Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.muted}
        style={styles.searchInput}
        selectionColor={COLORS.text}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        underlineColorAndroid="transparent"
      />

      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Text style={styles.clearText}>×</Text>
        </Pressable>
      )}
    </View>
  );
}

// --------------------------------------------------
// CATEGORY SELECTOR
// --------------------------------------------------

type CategoryChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export function CategoryChip({
  label,
  selected = false,
  onPress,
}: CategoryChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.categoryChip,
        selected && styles.categoryChipSelected,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.categoryText,
          selected && styles.categoryTextSelected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// --------------------------------------------------
// COMMUNITY CARD
// --------------------------------------------------

type CommunityCardProps = {
  community: CommunityData;
  onPress: () => void;
  onJoin: () => void;
};

export function CommunityCard({
  community,
  onPress,
  onJoin,
}: CommunityCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.communityCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.communityTop}>
        <View style={styles.communityAvatar}>
          <Text style={styles.communityInitial}>
            {community.name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.communityInfo}>
          <Text style={styles.communityName}>
            {community.name}
          </Text>

          <Text style={styles.communityCategory}>
            {community.category}
          </Text>
        </View>
      </View>

      <Text style={styles.communityDescription}>
        {community.description}
      </Text>

      <View style={styles.communityBottom}>
        <Text style={styles.memberCount}>
          {community.members.toLocaleString()} members
        </Text>

        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onJoin();
          }}
          accessibilityRole="button"
          accessibilityLabel={
            community.isJoined
              ? `Leave ${community.name}`
              : `Join ${community.name}`
          }
          style={({ pressed }) => [
            styles.joinButton,
            community.isJoined && styles.joinedButton,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.joinButtonText,
              community.isJoined && styles.joinedButtonText,
            ]}
          >
            {community.isJoined ? 'Joined' : 'Join'}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

// --------------------------------------------------
// INSIGHT MOTION ANIMATION
// --------------------------------------------------

function InsightMotion({ trigger }: { trigger: number }) {
  const scale = useSharedValue(0);
  const rotate = useSharedValue(-25);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(5);

  useEffect(() => {
    if (trigger === 0) return;

    cancelAnimation(scale);
    cancelAnimation(rotate);
    cancelAnimation(opacity);
    cancelAnimation(translateY);

    scale.value = 0;
    rotate.value = -25;
    opacity.value = 0;
    translateY.value = 5;

    scale.value = withSequence(
      withSpring(1.35, {
        damping: 5,
        stiffness: 220,
      }),
      withSpring(1, {
        damping: 8,
      })
    );

    rotate.value = withSequence(
      withSpring(18),
      withSpring(-12),
      withSpring(0)
    );

    translateY.value = withSequence(
      withSpring(-25),
      withTiming(-42, { duration: 450 })
    );

    opacity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withTiming(1, { duration: 450 }),
      withTiming(0, { duration: 300 })
    );

    return () => {
      cancelAnimation(scale);
      cancelAnimation(rotate);
      cancelAnimation(opacity);
      cancelAnimation(translateY);
    };
  }, [trigger, scale, rotate, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.insightMotion, animatedStyle]}
    >
      <Text style={styles.motionSpark}>✦</Text>
      <Text style={styles.motionNote}>♫</Text>
      <Text style={styles.motionSmallSpark}>✧</Text>
    </Animated.View>
  );
}

// --------------------------------------------------
// DISCUSSION CARD
// --------------------------------------------------

type DiscussionCardProps = {
  discussion: DiscussionData;
  onPress: () => void;
  onLike: () => void;
  onReply: () => void;
  onSave: () => void;
};

export function DiscussionCard({
  discussion,
  onPress,
  onLike,
  onReply,
  onSave,
}: DiscussionCardProps) {
  const previousLiked = useRef(discussion.isLiked ?? false);
  const [animationTrigger, setAnimationTrigger] = useState(0);

  useEffect(() => {
    const currentlyLiked = discussion.isLiked ?? false;

    if (currentlyLiked && !previousLiked.current) {
      setAnimationTrigger((current) => current + 1);
    }

    previousLiked.current = currentlyLiked;
  }, [discussion.isLiked]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.discussionCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.discussionHeader}>
        <View style={styles.authorAvatar}>
          <Text style={styles.avatarLetter}>
            {discussion.author.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>
            {discussion.author}
          </Text>

          <Text style={styles.discussionMeta}>
            {discussion.community} · {discussion.time}
          </Text>
        </View>

        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onSave();
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={
            discussion.isSaved ? 'Unsave discussion' : 'Save discussion'
          }
        >
          <Text style={styles.saveIcon}>
            {discussion.isSaved ? '◆' : '◇'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.discussionTitle}>
        {discussion.title}
      </Text>

      <Text
        style={styles.discussionContent}
        numberOfLines={4}
      >
        {discussion.content}
      </Text>

      <View style={styles.discussionFooter}>
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onLike();
          }}
          style={styles.footerAction}
          accessibilityRole="button"
          accessibilityLabel={
            discussion.isLiked ? 'Unlike discussion' : 'Like discussion'
          }
        >
          <View style={styles.likeAnimationContainer}>
            <Text
              style={[
                styles.footerIcon,
                discussion.isLiked && styles.activeIcon,
              ]}
            >
              {discussion.isLiked ? '👍' : '♡'}
            </Text>

            <InsightMotion trigger={animationTrigger} />
          </View>

          <Text style={styles.footerText}>
            {discussion.reactions.toLocaleString()}
          </Text>
        </Pressable>

        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onReply();
          }}
          style={styles.footerAction}
          accessibilityRole="button"
          accessibilityLabel={`${discussion.replies} replies`}
        >
          <Text style={styles.footerIcon}>◯</Text>

          <Text style={styles.footerText}>
            {discussion.replies.toLocaleString()} replies
          </Text>
        </Pressable>

        <View style={styles.footerSpacer} />

        <Text style={styles.readMore}>
          View discussion →
        </Text>
      </View>
    </Pressable>
  );
}

// --------------------------------------------------
// CREATE DISCUSSION BUTTON
// --------------------------------------------------

type CreateDiscussionButtonProps = {
  onPress: () => void;
};

export function CreateDiscussionButton({
  onPress,
}: CreateDiscussionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.createButton,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.createButtonIcon}>＋</Text>

      <Text style={styles.createButtonText}>
        Start a discussion
      </Text>
    </Pressable>
  );
}

// --------------------------------------------------
// EMPTY STATE
// --------------------------------------------------

type EmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Text style={styles.emptyIcon}>◇</Text>
      </View>

      <Text style={styles.emptyTitle}>
        {title}
      </Text>

      <Text style={styles.emptyDescription}>
        {description}
      </Text>

      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.emptyAction,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.emptyActionText}>
            {actionLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.4,
  },

  actionText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: '600',
  },

  searchContainer: {
    height: 50,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 20,
  },

  searchIcon: {
    color: COLORS.secondary,
    fontSize: 25,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    paddingVertical: 0,
  },

  clearText: {
    color: COLORS.secondary,
    fontSize: 22,
    paddingLeft: 8,
  },

  categoryChip: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    marginRight: 9,
  },

  categoryChipSelected: {
    backgroundColor: COLORS.text,
    borderColor: COLORS.text,
  },

  categoryText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: '600',
  },

  categoryTextSelected: {
    color: COLORS.background,
  },

  communityCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 17,
    padding: 16,
    marginBottom: 12,
  },

  communityTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  communityAvatar: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: COLORS.elevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  communityInitial: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '700',
  },

  communityInfo: {
    flex: 1,
    marginLeft: 12,
  },

  communityName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },

  communityCategory: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },

  communityDescription: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 14,
  },

  communityBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 17,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  memberCount: {
    color: COLORS.muted,
    fontSize: 12,
  },

  joinButton: {
    minWidth: 78,
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.text,
  },

  joinedButton: {
    backgroundColor: COLORS.elevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  joinButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '700',
  },

  joinedButtonText: {
    color: COLORS.text,
  },

  discussionCard: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 17,
    padding: 16,
    marginBottom: 13,
  },

  discussionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  authorAvatar: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: COLORS.elevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarLetter: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },

  authorInfo: {
    flex: 1,
    marginLeft: 10,
  },

  authorName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },

  discussionMeta: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },

  saveIcon: {
    color: COLORS.secondary,
    fontSize: 21,
    paddingHorizontal: 5,
  },

  discussionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 8,
  },

  discussionContent: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 21,
  },

  discussionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 17,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  footerAction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },

  footerIcon: {
    color: COLORS.secondary,
    fontSize: 20,
    marginRight: 6,
  },

  activeIcon: {
    color: COLORS.text,
  },

  likeAnimationContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 29,
    minHeight: 32,
  },

  insightMotion: {
    position: 'absolute',
    bottom: 0,
    left: -6,
    width: 43,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },

  motionNote: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '700',
    textShadowColor: '#FFFFFF',
    textShadowRadius: 10,
  },

  motionSpark: {
    position: 'absolute',
    top: -3,
    right: 1,
    color: '#FFFFFF',
    fontSize: 14,
  },

  motionSmallSpark: {
    position: 'absolute',
    bottom: 0,
    left: 1,
    color: '#FFFFFF',
    fontSize: 12,
  },

  footerText: {
    color: COLORS.secondary,
    fontSize: 12,
  },

  footerSpacer: {
    flex: 1,
  },

  readMore: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '600',
  },

  createButton: {
    height: 53,
    backgroundColor: COLORS.text,
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 12,
  },

  createButtonIcon: {
    color: COLORS.background,
    fontSize: 23,
    marginRight: 9,
  },

  createButtonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: '700',
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 45,
  },

  emptyIconContainer: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  emptyIcon: {
    color: COLORS.text,
    fontSize: 30,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },

  emptyAction: {
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 22,
    backgroundColor: COLORS.text,
  },

  emptyActionText: {
    color: COLORS.background,
    fontSize: 13,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.75,
  },
});
