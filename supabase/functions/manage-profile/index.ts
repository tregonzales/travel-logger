import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.1.0'
import { corsHeaders } from '../_shared/cors.ts'

interface ProfileData {
  username: string
  avatar_url?: string
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient: SupabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: {
            Authorization: req.headers.get('Authorization') ?? '',
            ...corsHeaders
          }
        }
      }
    )

    // Get user from auth header
    const token = req.headers.get('Authorization')!.replace('Bearer ', '');
    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser(token)

    
    if (authError || !user) {
      console.log('Error getting user:', authError?.message || 'No user found')
      return new Response(JSON.stringify({ 
        error: 'Unauthorized',
        details: authError?.message || 'No user found'
      }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }
    if (req.method === 'POST') {
      const profileData: ProfileData = await req.json()

      const { data: profile, error: updateError } = await supabaseClient
        .from('profiles')
        .upsert({
          username: profileData.username,
          avatar_url: profileData.avatar_url,
          id: user.id
        })
        .select()

      if (updateError) {
        return new Response(JSON.stringify({ error: updateError.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })
      }

      return new Response(JSON.stringify(profile), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
}) 