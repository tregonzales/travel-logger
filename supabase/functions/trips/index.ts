import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.1.0'
import { corsHeaders } from '../_shared/cors.ts'

interface TripData {
  title: string
  content?: string
  start_date?: string
  end_date?: string
  color: string
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  console.log('Authorization:', req.headers.get('Authorization'))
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
        console.log('User error:', userError)
        console.log('User:', user)
      throw new Error('Unauthorized')
    }

    // Handle GET request - fetch user's trips
    if (req.method === 'GET') {

      const reqUrl = new URL(req.url)
      const friendId = reqUrl.searchParams.get('friendId')
      console.log('Get friendId', friendId)

      const queryUserId = friendId ? friendId : user.id

      console.log('Get friendId', friendId)

      const { data: trips, error: tripsError } = await supabaseClient
        .from('trips')
        .select('*')
        .eq('user_id', queryUserId)
        .order('created_at', { ascending: false })

      if (tripsError) {
        throw tripsError
      }

      return new Response(JSON.stringify(trips), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Handle POST request - create new trip
    if (req.method === 'POST') {
      const tripData: TripData = await req.json()
      
      const { data: trip, error: insertError } = await supabaseClient
        .from('trips')
        .insert([
          {
            ...tripData,
            user_id: user.id
          }
        ])
        .select()

      if (insertError) {
        throw insertError
      }

      return new Response(JSON.stringify(trip), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Handle DELETE request - delete trip
    if (req.method === 'DELETE') {
      const reqUrl = new URL(req.url)
      const tripId = reqUrl.searchParams.get('tripId')

      if (!tripId) {
        throw new Error('Trip ID is required')
      }

      const { data: trip, error: deleteError } = await supabaseClient
        .from('trips')
        .delete()
        .eq('id', tripId)
        .eq('user_id', user.id) // Ensure user owns the trip
        .select()

      if (deleteError) {
        throw deleteError
      }

      return new Response(JSON.stringify(trip), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Handle PATCH request - update trip
    if (req.method === 'PATCH') {
      const tripData: TripData & { id: string } = await req.json()
      const { id, ...updateData } = tripData

      const { data: trip, error: updateError } = await supabaseClient
        .from('trips')
        .update(updateData)
        .eq('id', id)
        .select()

      if (updateError) {
        throw updateError
      }

      return new Response(JSON.stringify(trip), {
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