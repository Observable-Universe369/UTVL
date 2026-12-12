/**
 * UT-VL AUTHENTICATION SYSTEM
 *
 * ORIGINAL SOURCE:
 * UTVL_Login_System.py
 *
 * NATIVE MIGRATION OF YOUR ORIGINAL FUNCTIONS:
 * utvl_sign_up()  -> utvlSignUp()
 * utvl_sign_in()  -> utvlSignIn()
 * utvl_sign_out() -> utvlSignOut()
 *
 * Original architecture and requirements are retained.
 */

import { supabase } from '@/lib/supabase';

// --------------------------------------------------
// UT-VL AUTHENTICATION SERVICE
// Migrated from UTVL_Login_System.py
// --------------------------------------------------

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// --------------------------------------------------
// 1. ACCOUNT REGISTRATION
// Original: utvl_sign_up()
// --------------------------------------------------

export async function utvlSignUp(
  email: string,
  password: string,
  emailRedirectTo?: string
) {
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail || !password) {
    throw new Error('Enter your email address and password.');
  }

  const { data, error } = await supabase.auth.signUp({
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
// Original: utvl_sign_in()
// --------------------------------------------------

export async function utvlSignIn(
  email: string,
  password: string
) {
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail || !password) {
    throw new Error('Enter your email address and password.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) {
    throw error;
  }

  if (!data.session) {
    throw new Error('Authentication did not return a session.');
  }

  return {
    user: data.user,
    session: data.session,
  };
}

// --------------------------------------------------
// 3. ACCOUNT SIGN-OUT
// Original: utvl_sign_out()
// --------------------------------------------------

export async function utvlSignOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}
