import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.1.0'
import { corsHeaders } from '../_shared/cors.ts'
import { Friendship } from '../_shared/types.ts'

// Import handlers
import { handleSendRequest } from './send-request.ts'
import { handleGetFriends } from './get-friends.ts'
import { handleRespondToRequest } from './respond-to-request.ts'

serve(async (req: Request) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Extract the path segments
    const url = new URL(req.url)
    const pathSegments = url.pathname.split('/')
    const subRoute = pathSegments.length > 2 ? pathSegments[2] : ''
    
    console.log('Request to friends sub-route:', subRoute)

    // Create Supabase client with user's auth token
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
    const token = req.headers.get('Authorization')?.replace('Bearer ', '')
    if (!token) {
      throw new Error('Unauthorized')
    }

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token)
    if (userError || !user) {
      throw new Error('Unauthorized')
    }

    // Route the request based on the sub-route
    switch (subRoute) {
      case 'send-request':
        return handleSendRequest(req, supabaseClient, user)
      
      case 'respond-to-request':
        return handleRespondToRequest(req, supabaseClient, user)
      
      case 'get-friends':
        return handleGetFriends(req, supabaseClient, user)
      
      default:
        throw new Error(`Not found: ${subRoute}`)
    }
  } catch (error) {
    console.error('Error in friends function:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: error.message.includes('Unauthorized') ? 401 : 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
}) 