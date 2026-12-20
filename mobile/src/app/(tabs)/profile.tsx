
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import type { Session } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import { utvlSignOut } from '@/lib/auth';

const C = {
  background: '#000000',
  surface: '#101010',
  border: '#252525',
  white: '#FFFFFF',
  muted: '#929292',
};

export default function ProfileScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) {
        console.error('Session restoration failed:', error.message);
      }

      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;

      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    try {
      setSigningOut(true);
      await utvlSignOut();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to sign out. Please try again.';

      Alert.alert('Sign out failed', message);
    } finally {
      setSigningOut(false);
    }
  }

  const email = session?.user.email ?? '';
  const avatarLetter = email ? email.charAt(0).toUpperCase() : 'U';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.brand}>UT·VL</Text>
        <Text style={styles.caption}>YOUR ACCOUNT</Text>
      </View>

      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{avatarLetter}</Text>
        </View>

        <Text style={styles.title}>
          {session ? 'Your account' : 'Your profile'}
        </Text>

        {loading ? (
          <ActivityIndicator
            color={C.white}
            style={styles.loader}
          />
        ) : (
          <Text style={styles.subtitle}>
            {session
              ? email
              : 'Sign in to access your UT-VL account.'}
          </Text>
        )}

        {!loading && (
          <TouchableOpacity
            style={styles.authButton}
            onPress={() => {
              if (session) {
                handleSignOut();
              } else {
                router.push('/auth');
              }
            }}
            disabled={signingOut}
            activeOpacity={0.8}
          >
            {signingOut ? (
              <ActivityIndicator color={C.white} />
            ) : (
              <Text style={styles.authButtonText}>
                {session ? 'Sign out' : 'Sign in'}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ACCOUNT</Text>

        <View style={styles.item}>
          <Text style={styles.itemTitle}>Personal information</Text>
          <Text style={styles.arrow}>›</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.itemTitle}>Preferences</Text>
          <Text style={styles.arrow}>›</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.itemTitle}>Privacy and security</Text>
          <Text style={styles.arrow}>›</Text>
        </View>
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
    textAlign: 'center',
  },
  loader: {
    marginTop: 12,
  },
  authButton: {
    minWidth: 130,
    minHeight: 44,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  authButtonText: {
    color: C.white,
    fontSize: 13,
    fontWeight: '700',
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
