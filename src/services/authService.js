import { supabase } from '../supabaseClient';


export async function getUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

export async function ensureSession() {
  const existing = await getUserId();
  if (existing) return existing;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw new Error(error.message);
  return data.user.id;
}

export async function signUp({ fullName, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) throw new Error(error.message);
  if (data.user && data.user.identities?.length === 0) {
    throw new Error('An account with this email already exists. Try logging in.');
  }
}

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === 'email_not_confirmed' || /not confirmed/i.test(error.message)) {
      throw new Error('Please verify your email first. Check your inbox for the link.');
    }
    if (error.code === 'invalid_credentials' || /invalid login/i.test(error.message)) {
      throw new Error('Wrong email or password.');
    }
    throw new Error(error.message);
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function ensureProfile(user) {
  const existingProfile = await getProfile(user.id);
  if (existingProfile) return existingProfile;

  const { error } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      email: user.email,
      full_name: user.user_metadata?.full_name ?? null,
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );
  if (error) throw new Error(error.message);

  const createdProfile = await getProfile(user.id);
  if (!createdProfile) throw new Error('Could not load your profile.');
  return createdProfile;
}
