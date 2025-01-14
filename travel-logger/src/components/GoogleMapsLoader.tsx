import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const MAX_RETRIES = 5
let retryCount = 0
let scriptLoaded = false  // Static flag to track script loading

export const useGoogleMapsLoader = () => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [google, setGoogle] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Prevent multiple loads - check BEFORE async function
    if (isLoading || isLoaded || scriptLoaded) return

    // Check if already loaded
    if (window.google?.maps) {
      setIsLoaded(true)
      setGoogle(window.google)
      scriptLoaded = true
      return
    }

    // Set loading state BEFORE starting async operation
    setIsLoading(true)

    const loadMaps = async () => {
      try {
        console.log('Starting maps load...')

        // Get auth token
        console.log('Getting auth session...')
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) {
          throw new Error('No auth session')
        }
        console.log('Got auth session')

        // Fetch script content
        console.log('Fetching maps script...')
        const scriptUrl = new URL(`${import.meta.env.VITE_FUNCTION_URL}/maps-proxy`)
        scriptUrl.searchParams.append('libraries', 'places,marker')
        
        const response = await fetch(scriptUrl, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch maps script: ${response.status}`)
        }
        console.log('Got script response')

        const scriptContent = await response.text()
        console.log('Got script content, length:', scriptContent.length)

        // Create and execute script
        const script = document.createElement('script')
        script.type = 'text/javascript'
        script.innerHTML = scriptContent
        document.head.appendChild(script)

        console.log('Script executed')

        // Initialize libraries
        console.log('Initializing libraries...')
        await Promise.all([
          window.google.maps.importLibrary("places"),
          window.google.maps.importLibrary("marker")
        ])
        console.log('Libraries initialized')

        scriptLoaded = true
        setGoogle(window.google)
        setIsLoaded(true)
        retryCount = 0
        console.log('Maps load complete')
      } catch (error) {
        console.error('Failed to load Google Maps:', error)
        retryCount++
        if (retryCount < MAX_RETRIES) {
          console.log(`Retrying in ${retryCount} seconds...`)
          setTimeout(loadMaps, 1000 * retryCount)
        }
      } finally {
        setIsLoading(false)
      }
    }

    loadMaps()
  }, [isLoading, isLoaded])

  return { isLoaded, google }
}

declare global {
  interface Window {
    google: any;
    initGoogleMaps: () => void;
  }
} 