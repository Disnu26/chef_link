import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers: corsHeaders });
  }

  const { username, password, role, displayName } = body;
  if (!username || !password || !role || !displayName) {
    return new Response(
      JSON.stringify({ error: 'username, password, role and displayName are required' }),
      { status: 400, headers: corsHeaders },
    );
  }

  const clean = username.trim().toLowerCase();
  const usernameRe = /^[a-z0-9_]{3,20}$/;
  if (!usernameRe.test(clean)) {
    return new Response(
      JSON.stringify({ error: 'Username must be 3–20 characters: letters, numbers, underscores only.' }),
      { status: 400, headers: corsHeaders },
    );
  }

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // Check username availability
  const { data: taken } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('username', clean)
    .maybeSingle();

  if (taken) {
    return new Response(
      JSON.stringify({ error: 'Username already taken. Please choose another.' }),
      { status: 409, headers: corsHeaders },
    );
  }

  // Create auth user — email_confirm:true skips the confirmation email entirely
  const email = `${clean}@cheflink.internal`;
  const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError || !userData.user) {
    return new Response(
      JSON.stringify({ error: createError?.message ?? 'Failed to create account.' }),
      { status: 400, headers: corsHeaders },
    );
  }

  // Insert profile using service role (bypasses RLS)
  const { error: profileError } = await supabaseAdmin
    .from('profiles')
    .insert({
      id: userData.user.id,
      role,
      display_name: displayName.trim(),
      username: clean,
      city: 'Chennai',
      language: 'en',
    });

  if (profileError) {
    // Rollback auth user so the username is freed
    await supabaseAdmin.auth.admin.deleteUser(userData.user.id);
    return new Response(
      JSON.stringify({ error: profileError.message }),
      { status: 400, headers: corsHeaders },
    );
  }

  return new Response(
    JSON.stringify({ success: true, email }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  );
});
