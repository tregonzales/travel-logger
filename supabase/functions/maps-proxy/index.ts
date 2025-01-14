import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { corsHeaders } from '../_shared/cors.ts'

console.log('Maps proxy function started')

serve(async (req) => {
  // Log the incoming request
  console.log('Received request:', req.url)
  
  try {
    const apiKey = Deno.env.get('GOOGLE_MAPS_API_KEY')
    if (!apiKey) {
      throw new Error('GOOGLE_MAPS_API_KEY not found')
    }

    const url = new URL(req.url)
    const libraries = url.searchParams.get('libraries') || ''
    
    // Log the constructed URL
    const mapsUrl = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=${libraries}&callback=initMap`
    console.log('Fetching from:', mapsUrl)

    const response = await fetch(mapsUrl)
    const script = await response.text()

    // Log success
    console.log('Successfully fetched Google Maps script')

    return new Response(script, {
      headers: {
        ...corsHeaders,
        'content-type': 'application/javascript',
      },
    })
  } catch (error) {
    // Log the error
    console.error('Maps proxy error:', error)
    
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: {
        ...corsHeaders,
        'content-type': 'application/json',
      },
    })
  }
}) 