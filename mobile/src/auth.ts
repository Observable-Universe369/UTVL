
/**
 * UT-VL AUTHENTICATION SYSTEM
 *
 * Native migration of:
 * UTVL_Login_System.py
 *
 * Authentication remains optional at application startup.
 * Supabase is required only when an authentication function
 * is explicitly called.
 */

import {
  supabase,
  isSupabaseConfigured,
} from '@/lib/supabase';

// --------------------------------------------------
// AUTHENTICATION CLIENT VALIDATION
// --------------------------------------------------

function getSupabaseClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Authentication is currently unavailable. Please try again later.'
    );
  }

  return supabase;
}

// --------------------------------------------------
// EMAIL NORMALIZATION
// --------------------------------------------------

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// --------------------------------------------------
// 1. ACCOUNT REGISTRATION
// --------------------------------------------------

export async function utvlSignUp(
  email: string,
  password: string,
  emailRedirectTo?: string
) {
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail || !password) {
    throw new Error(
      'Enter your email address and password.'
    );
  }

  const client = getSupabaseClient();

  const { data, error } = await client.auth.signUp({
    email: cleanEmail,
    password,
    ...(emailRedirectTo
      ? { options: { emailRedirectTo } }
      : {}),
  });

  if (error) {
    throw error;
  }

  return {
    user: data.user,
    session: data.session,
    requiresEmailConfirmation: data.session === null,
  };
}

// --------------------------------------------------
// 2. ACCOUNT SIGN-IN
// --------------------------------------------------

export async function utvlSignIn(
  email: string,
  password: string
) {
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail || !password) {
    throw new Error(
      'Enter your email address and password.'
    );
  }

  const client = getSupabaseClient();

  const { data, error } =
    await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

  if (error) {
    throw error;
  }

  if (!data.session) {
    throw new Error(
      'Authentication did not return a session.'
    );
  }

  return {
    user: data.user,
    session: data.session,
  };
}

// --------------------------------------------------
// 3. ACCOUNT SIGN-OUT
// --------------------------------------------------

export async function utvlSignOut(): Promise<void> {
  const client = getSupabaseClient();

  const { error } = await client.auth.signOut();

  if (error) {
    throw error;
  }
}
