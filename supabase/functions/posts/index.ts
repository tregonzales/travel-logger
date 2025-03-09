import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.1.0'
import { corsHeaders } from '../_shared/cors.ts'

interface TravelPost {
  id?: string
  title: string
  content: string
  latitude: number
  longitude: number
  image_urls?: string[]
  place_id?: string
  place_name?: string
  place_url?: string
  date: string
  trip_id?: string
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
      error: userError,
    } = await supabaseClient.auth.getUser(token)

    if (userError || !user) {
      throw new Error('Unauthorized')
    }

    // Handle GET request - fetch user's posts
    if (req.method === 'GET') {

      const reqUrl = new URL(req.url)
      const friendId = reqUrl.searchParams.get('friendId')
      console.log('Get friendId', friendId)

      const queryUserId = friendId ? friendId : user.id

      console.log('Get friendId', friendId)

      const { data: posts, error: postsError } = await supabaseClient
        .from('travel_posts')
        .select('*')
        .eq('user_id', queryUserId)
        .order('created_at', { ascending: false })

      if (postsError) {
        throw postsError
      }

      return new Response(JSON.stringify(posts), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Handle POST request - create new post
    if (req.method === 'POST') {
      const postData: TravelPost = await req.json()
      
      const { data: newPost, error: createError } = await supabaseClient
        .from('travel_posts')
        .insert([
          {
            ...postData,
            user_id: user.id,
            // trip_id: postData.trip_id
          }
        ])
        .select()

      if (createError) {
        throw createError
      }

      return new Response(JSON.stringify(newPost), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    if (req.method === 'PATCH') {
      const postData: TravelPost = await req.json()
      
      const { data: newPost, error: createError } = await supabaseClient
        .from('travel_posts')
        .upsert([
          {
            ...postData,
            user_id: user.id,
            // trip_id: postData.trip_id
          }
        ])
        .select()

      if (createError) {
        throw createError
      }

      return new Response(JSON.stringify(newPost), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    if (req.method === 'DELETE') {

      const reqUrl = new URL(req.url)
      const postId = reqUrl.searchParams.get('postId')
      
      const { error: deleteError } = await supabaseClient
        .from('travel_posts')
        .delete()
        .eq('id', postId)

      if (deleteError) {
        throw deleteError
      }

      return new Response(JSON.stringify({ message: 'Post deleted' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }


    throw new Error(`Method ${req.method} not allowed`)

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
}) 