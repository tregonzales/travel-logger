import { useEffect, useState } from 'react'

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

    // Set loading state immediately
    setIsLoading(true)

    // Create and append script
    const scriptUrl = new URL(`${import.meta.env.VITE_FUNCTION_URL}/maps-proxy`)
    // Explicitly request both libraries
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
      })
    }

    script.onerror = (error) => {
      console.error('Failed to load Google Maps:', error)
      setIsLoading(false)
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