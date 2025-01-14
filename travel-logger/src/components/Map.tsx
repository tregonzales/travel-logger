import { useEffect, useState } from 'react'
import { GoogleMap } from '@react-google-maps/api'
import { fetchPosts } from '../lib/api'
import { useGoogleMapsLoader } from './GoogleMapsLoader'
import PostDetails from './PostDetails'

/**
 * Map Component
 * 
 * Displays Google Maps with custom markers for travel posts.
 * Takes up entire viewport below AppBar.
 * 
 * Structure:
 * +------------------------+
 * |     Google Map         |
 * |                        |
 * |    📍 <- Markers       | <- Advanced markers with click handlers
 * |                        |
 * |   [User Location]      | <- Centers here if permission granted
 * |                        |
 * +------------------------+
 */
interface TravelPost {
  id: string
  title: string
  content: string
  latitude: number
  longitude: number
  user_id: string
  date: string
  image_urls?: string[]
  place_name?: string
  place_url?: string
}

interface MapProps {
  refreshTrigger: number
}

const Map = ({ refreshTrigger }: MapProps) => {
  // Custom hook to handle Google Maps loading
  const { isLoaded, google } = useGoogleMapsLoader()
  
  // State management
  const [posts, setPosts] = useState<TravelPost[]>([])  // All travel posts
  const [center, setCenter] = useState({ lat: 0, lng: 0 })  // Map center coordinates
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [markers, setMarkers] = useState<any[]>([])  // Active map markers
  const [map, setMap] = useState<google.maps.Map | null>(null)  // Map instance
  const [selectedPost, setSelectedPost] = useState<TravelPost | null>(null)

  // Separate the data fetching useEffect
  useEffect(() => {
    console.log('Map refresh triggered:', refreshTrigger)
    const loadData = async () => {
      try {
        setIsLoading(true)
        const data = await fetchPosts()
        console.log('Fetched new posts:', data) // Debug log
        setPosts(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load posts')
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [refreshTrigger])

  // Keep the geolocation useEffect separate
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCenter({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
      },
      () => {
        setCenter({ lat: 0, lng: 0 })
      }
    )
  }, []) // Only run once on mount

  // Create or update markers when posts/map changes
  useEffect(() => {
    if (!isLoaded || !map || !google) return

    const createMarkers = async () => {
      // Clear existing markers from map
      markers.forEach(marker => marker.map = null)

      // Load advanced marker library
      const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary("marker") as any

      // Create new markers for each post
      const newMarkers = posts.map(post => {
        // Create custom pin element
        const pin = new PinElement({
          glyph: "📍",  // Emoji marker
          title: post.title,
        })

        // Create advanced marker with custom pin
        const marker = new AdvancedMarkerElement({
          map,
          position: { lat: post.latitude, lng: post.longitude },
          title: post.title,
          content: pin.element
        })

        // Add click interaction
        marker.addListener('click', () => {
          console.log('Marker clicked, post data:', post) // Debug log
          setSelectedPost(post)
        })

        return marker
      })

      setMarkers(newMarkers)
    }

    createMarkers()

    // Cleanup markers on unmount
    return () => {
      markers.forEach(marker => marker.map = null)
    }
  }, [posts, map, isLoaded, google])

  // Loading and error states
  if (!isLoaded) return <div>Loading maps...</div>
  if (isLoading) return <div>Loading posts...</div>
  if (error) return <div>Error: {error}</div>

  // Render map
  console.log('Rendering Map with selectedPost:', selectedPost) // Debug log
  return (
    <>
      <GoogleMap
        mapContainerStyle={{
          width: '100%',    // Full container width
          height: '100%'    // Full container height
        }}
        center={center}     // Center on user or world
        zoom={2}            // Initial zoom level
        onLoad={map => setMap(map)}  // Store map instance
        options={{
          mapId: '63bdf99d27e2be3e'  // Custom map style ID
        }}
      />
      <PostDetails
        open={!!selectedPost}
        onClose={() => setSelectedPost(null)}
        post={selectedPost}
      />
    </>
  )
}

export default Map