
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  utvlSignIn,
  utvlSignUp,
} from '@/lib/auth';

const COLORS = {
  background: '#000000',
  surface: '#0A0A0A',
  border: '#252525',
  text: '#FFFFFF',
  secondary: '#A0A0A0',
  accent: '#9B7BFF',
};

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

async function handleAuth() {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail || !password) {
    setMessage('Please enter your email and password.');
    return;
  }

  if (!isLogin && !confirmPassword) {
    setMessage('Please confirm your password.');
    return;
  }

  if (!isLogin && password !== confirmPassword) {
    setMessage('Your passwords do not match.');
    return;
  }

  if (password.length < 6) {
    setMessage('Password must contain at least 6 characters.');
    return;
  }

  setLoading(true);
  setMessage('');

  try {
    if (isLogin) {
      await utvlSignIn(cleanEmail, password);
    } else {
      const result = await utvlSignUp(cleanEmail, password);

      if (result.requiresEmailConfirmation) {
        setMessage(
          'Account created. Please verify your email before signing in.'
        );
      } else {
        setMessage('Your account has been created successfully.');
      }
    }
  } catch (error: unknown) {
    setMessage(
      error instanceof Error
        ? error.message
        : 'Authentication failed. Please try again.'
    );
  } finally {
    setLoading(false);
  }
}
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.logo}>UT·VL</Text>

        <Text style={styles.tagline}>
          USE OF TIME FOR VALUE OF LIFE
        </Text>

        <View style={styles.headingContainer}>
          <Text style={styles.heading}>
            {isLogin ? 'Welcome back.' : 'Begin your journey.'}
          </Text>

          <Text style={styles.subtitle}>
            {isLogin
              ? 'Continue discovering knowledge and exploring ideas.'
              : 'Create your account and start building your future.'}
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>EMAIL ADDRESS</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#666666"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
            editable={!loading}
          />          
          <Text style={styles.label}>PASSWORD</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor="#666666"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            editable={!loading}
          />

          {!isLogin && (
            <>
              <Text style={styles.label}>CONFIRM PASSWORD</Text>

              <TextInput
                style={styles.input}
                placeholder="Confirm your password"
                placeholderTextColor="#666666"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!loading}
              />
            </>
          )}


          {!!message && (
            <Text style={styles.message}>{message}</Text>
          )}

          <Pressable
            style={[styles.primaryButton, loading && styles.disabled]}
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                {isLogin ? 'Sign In' : 'Create Account'}
              </Text>
            )}
          </Pressable>

          <View style={styles.switchContainer}>
            <Text style={styles.switchText}>
              {isLogin
                ? "Don't have an account? "
                : 'Already have an account? '}
            </Text>

            <Pressable
              onPress={() => 
                {setIsLogin(!isLogin);
                 setMessage('');
                 setConfirmPassword('');
              }}
              disabled={loading}
            >
              <Text style={styles.switchAction}>
                {isLogin ? 'Sign Up' : 'Sign In'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 28,
  },
  logo: {
    color: COLORS.text,
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: 3,
    textAlign: 'center',
  },
  tagline: {
    color: COLORS.secondary,
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 8,
  },
  headingContainer: {
    marginTop: 65,
    marginBottom: 35,
  },
  heading: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: '700',
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
  },
  form: {
    gap: 12,
  },
  label: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 12,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    color: COLORS.text,
    fontSize: 15,
    paddingHorizontal: 16,
    height: 54,
  },
  message: {
    color: '#FF8585',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  primaryButton: {
    backgroundColor: COLORS.accent,
    height: 54,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  disabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },
  switchText: {
    color: COLORS.secondary,
    fontSize: 13,
  },
  switchAction: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: '700',
  },
});
