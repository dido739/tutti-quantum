// Supabase Edge Function: sign in with a username instead of an e-mail.
// The e-mail is resolved on the server with the service role and is never
// sent to the browser, so usernames shown on the leaderboard cannot be turned
// into e-mail addresses.
//
// Deploy: supabase functions deploy login-with-username
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const GENERIC_ERROR = 'Invalid username/email or password';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let username = '';
  let password = '';
  try {
    const body = await req.json();
    username = String(body.username ?? '').trim();
    password = String(body.password ?? '');
  } catch {
    return json({ error: 'Invalid request' }, 400);
  }
  if (!username || !password || username.length > 64) return json({ error: GENERIC_ERROR }, 400);

  const url = Deno.env.get('SUPABASE_URL')!;
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: email, error } = await admin.rpc('get_email_for_username', { p_username: username });
  if (error || !email) return json({ error: GENERIC_ERROR }, 401);

  const anon = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false } });
  const { data, error: signInError } = await anon.auth.signInWithPassword({ email, password });
  if (signInError || !data.session) return json({ error: GENERIC_ERROR }, 401);

  return json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
});
