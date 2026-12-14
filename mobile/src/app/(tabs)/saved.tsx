
import React from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  background: '#000000',
  surface: '#101010',
  border: '#252525',
  white: '#FFFFFF',
  muted: '#929292',
};

export default function SavedScreen() {
  // Saved-video storage will be connected next.
  const savedVideos: any[] = [];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.brand}>UT·VL</Text>
        <Text style={styles.label}>YOUR PERSONAL LIBRARY</Text>
      </View>

      <View style={styles.heading}>
        <Text style={styles.title}>Saved.</Text>
        <Text style={styles.subtitle}>
          Knowledge worth returning to.
        </Text>
      </View>

      {savedVideos.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.iconCircle}>
            <Text style={styles.bookmark}>⌑</Text>
          </View>

          <Text style={styles.emptyTitle}>
            Your library starts here.
          </Text>

          <Text style={styles.emptyDescription}>
            Save videos from your feed to build
            your personal knowledge library.
          </Text>
        </View>
      ) : (
        <FlatList
          data={savedVideos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable style={styles.videoCard}>
              <Image
                source={{ uri: item.thumbnail }}
                style={styles.thumbnail}
              />
              <View style={styles.videoInfo}>
                <Text style={styles.videoTitle}>
                  {item.title}
                </Text>
                <Text style={styles.creator}>
                  {item.creator}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
    paddingHorizontal: 19,
  },
  header: {
    paddingTop: 17,
  },
  brand: {
    color: C.white,
    fontSize: 25,
    fontWeight: '900',
  },
  label: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  heading: {
    marginTop: 43,
  },
  title: {
    color: C.white,
    fontSize: 36,
    fontWeight: '900',
  },
  subtitle: {
    color: C.muted,
    fontSize: 13,
    marginTop: 8,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingBottom: 90,
  },
  iconCircle: {
    width: 65,
    height: 65,
    borderRadius: 33,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookmark: {
    color: C.white,
    fontSize: 32,
  },
  emptyTitle: {
    color: C.white,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 22,
  },
  emptyDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 10,
  },
  videoCard: {
    flexDirection: 'row',
    marginTop: 18,
    padding: 10,
    backgroundColor: C.surface,
    borderRadius: 12,
  },
  thumbnail: {
    width: 115,
    height: 70,
    borderRadius: 7,
  },
  videoInfo: {
    flex: 1,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  videoTitle: {
    color: C.white,
    fontSize: 12,
    fontWeight: '700',
  },
  creator: {
    color: C.muted,
    fontSize: 10,
    marginTop: 6,
  },
});
