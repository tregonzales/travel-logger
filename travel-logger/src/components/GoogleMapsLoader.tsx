import { useEffect, useState } from 'react'

const MAX_RETRIES = 5
let retryCount = 0

export const useGoogleMapsLoader = () => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [google, setGoogle] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Prevent multiple loads
    if (isLoading || isLoaded) return

    // Check if already loaded
    if (window.google?.maps) {
      setIsLoaded(true)
      setGoogle(window.google)
      return
    }

    // Check retry limit
    if (retryCount >= MAX_RETRIES) {
      console.error('Failed to load Google Maps after', MAX_RETRIES, 'attempts')
      return
    }

    // Set loading state immediately
    setIsLoading(true)

    // Create and append script
    const scriptUrl = new URL(`${import.meta.env.VITE_FUNCTION_URL}/maps-proxy`)
    scriptUrl.searchParams.append('libraries', 'places,marker')

    const script = document.createElement('script')
    script.src = scriptUrl.toString()
    script.async = true
    script.defer = true
    
    script.onload = () => {
      setGoogle(window.google)
      Promise.all([
        window.google.maps.importLibrary("places"),
        window.google.maps.importLibrary("marker")
      ])
      .then(() => {
        setIsLoaded(true)
        setIsLoading(false)
        retryCount = 0 // Reset on success
      })
    }

    script.onerror = async (error) => {
      console.error('Failed to load Google Maps:', error)
      
      // Try to get response details
      try {
        const response = await fetch(scriptUrl.toString())
        console.error('Maps proxy response:', {
          status: response.status,
          statusText: response.statusText,
          body: await response.text()
        })
      } catch (fetchError) {
        console.error('Error fetching from proxy:', fetchError)
      }

      setIsLoading(false)
      retryCount++
      
      // Retry with exponential backoff if under limit
      if (retryCount < MAX_RETRIES) {
        setTimeout(() => {
          setIsLoading(false) // Allow next retry
        }, 1000 * retryCount)
      }
    }

    document.head.appendChild(script)
  }, [isLoading, isLoaded])

  return { isLoaded, google }
}

declare global {
  interface Window {
    google: any
  }
} 