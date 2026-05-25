import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createHmac } from 'https://deno.land/std@0.168.0/node/crypto.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const { folder, public_id } = await req.json();
  const timestamp = Math.round(Date.now() / 1000);
  const apiSecret = Deno.env.get('CLOUDINARY_API_SECRET')!;

  const params = `folder=${folder}&public_id=${public_id}&timestamp=${timestamp}`;
  const signature = createHmac('sha1', apiSecret).update(params).digest('hex');

  return new Response(
    JSON.stringify({ timestamp, signature }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  );
});
