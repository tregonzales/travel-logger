import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.1.0'
import { corsHeaders } from '../_shared/cors.ts'

interface TravelPost {
  title: string
  content: string
  latitude: number
  longitude: number
  image_urls?: string[]
  place_id?: string
  place_name?: string
  place_url?: string
  date: string
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { 
      headers: { 
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    })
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

    const { data, error: authError } = await supabaseClient.auth.getUser()
    const user = data?.user

    if (authError || !user) {
      return new Response(JSON.stringify({ 
        error: 'Unauthorized',
        details: authError?.message || 'No user found'
      }), {
        status: 401,
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      })
    }

    if (req.method === 'POST') {
      const postData: TravelPost = await req.json()

      const { data: newPost, error: createError } = await supabaseClient
        .from('travel_posts')
        .insert({
          title: postData.title,
          content: postData.content,
          latitude: postData.latitude,
          longitude: postData.longitude,
          image_urls: postData.image_urls,
          place_id: postData.place_id,
          place_name: postData.place_name,
          place_url: postData.place_url,
          date: postData.date,
          user_id: user.id
        })
        .select()

      if (createError) {
        console.error('Create post error:', createError)
        return new Response(JSON.stringify({ error: createError.message }), {
          status: 500,
          headers: { 
            ...corsHeaders,
            'Content-Type': 'application/json'
          }
        })
      }

      return new Response(JSON.stringify(newPost), {
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      })
    } else {
      const { data: posts, error: postsError } = await supabaseClient
        .from('travel_posts')
        .select('*')
        .eq('user_id', user.id)

      if (postsError) {
        console.error('Error fetching posts:', postsError)
        return new Response(
          JSON.stringify({ error: 'Failed to fetch posts', details: postsError.message }), 
          { status: 500 }
        )
      }

      return new Response(
        JSON.stringify(posts),
        { 
          headers: { 
            ...corsHeaders,
            'Content-Type': 'application/json'
          } 
        }
      )
    }
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 500,
      headers: { 
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    })
  }
}) 