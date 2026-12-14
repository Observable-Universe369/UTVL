

import React from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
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

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.brand}>UT·VL</Text>
        <Text style={styles.caption}>YOUR ACCOUNT</Text>
      </View>

      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>U</Text>
        </View>
        <Text style={styles.title}>Your profile</Text>
        <Text style={styles.subtitle}>
          Your UT-VL account and preferences.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ACCOUNT</Text>

        <TouchableOpacity style={styles.item}>
          <Text style={styles.itemTitle}>Personal information</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item}>
          <Text style={styles.itemTitle}>Preferences</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item}>
          <Text style={styles.itemTitle}>Privacy and security</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ABOUT UT-VL</Text>
        <View style={styles.item}>
          <Text style={styles.itemTitle}>Version</Text>
          <Text style={styles.value}>1.0.0</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 16,
  },
  brand: {
    color: C.white,
    fontSize: 25,
    fontWeight: '900',
  },
  caption: {
    color: C.muted,
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  profile: {
    alignItems: 'center',
    paddingVertical: 38,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: C.white,
    fontSize: 30,
    fontWeight: '800',
  },
  title: {
    color: C.white,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 17,
  },
  subtitle: {
    color: C.muted,
    fontSize: 12,
    marginTop: 7,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    color: C.muted,
    fontSize: 10,
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  item: {
    minHeight: 54,
    backgroundColor: C.surface,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemTitle: {
    color: C.white,
    fontSize: 13,
  },
  arrow: {
    color: C.muted,
    fontSize: 23,
  },
  value: {
    color: C.muted,
    fontSize: 12,
  },
});
