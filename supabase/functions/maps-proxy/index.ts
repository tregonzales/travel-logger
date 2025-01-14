import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { corsHeaders } from '../_shared/cors.ts'


serve(async (req) => {
  try {
    const url = new URL(req.url)
    const apiKey = Deno.env.get('GOOGLE_MAPS_API_KEY')
    const MAP_ID = '63bdf99d27e2be3e'

    // Create Google Maps API URL without callback
    const mapsUrl = new URL('https://maps.googleapis.com/maps/api/js')
    
    // Copy all query parameters except callback
    url.searchParams.forEach((value, key) => {
      if (key !== 'callback') {  // Skip callback parameter
        mapsUrl.searchParams.append(key, value)
      }
    })

    // Add API key and map ID
    mapsUrl.searchParams.append('key', apiKey)
    mapsUrl.searchParams.append('v', 'weekly')
    mapsUrl.searchParams.append('map_ids', MAP_ID)

    const response = await fetch(mapsUrl.toString())
    const text = await response.text()

    if (req.method === 'OPTIONS') {
      return new Response('ok', { headers: corsHeaders })
    }

    return new Response(text, {
      headers: { ...corsHeaders, 'Content-Type': 'application/javascript' }
    })
  } catch (error) {
    console.error('Maps proxy error:', error)
    return new Response('Error loading Google Maps', { status: 500 })
  }
}) 