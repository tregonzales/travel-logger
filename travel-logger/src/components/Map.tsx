import { useEffect, useRef, useState } from 'react'
import PostDetails from './PostDetails'
import { TravelPost, TripsDict } from '../types'

interface MapProps {
  google: any
  posts: TravelPost[]
  trips: TripsDict
  center: { lat: number; lng: number }
  selectedTripId: string | null
  onInitialized?: () => void  // Add optional callback
}

const zoomOnPost = (map: google.maps.Map, post: TravelPost) => {
  map.setCenter({ lat: post.latitude, lng: post.longitude })
  map.setZoom(13)
}

// Pure function that requires all dependencies
const createMarkers = async (
  map: google.maps.Map,
  google: any,
  posts: TravelPost[],
  trips: TripsDict,
  onPostSelect: (post: TravelPost) => void
) => {
  const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary("marker") as any
  const markers: any[] = []
  const MAX_DROP_DELAY = 1500
  // Create all markers first but don't add them to map
  const markerPromises = posts.map(async (post, index) => {
    const trip = post.trip_id ? trips[post.trip_id] : undefined
    
    const pin = new PinElement({
      glyph: trip?.marker || "📍",
      title: post.title,
      background: trip?.color || "#EA4335",
      borderColor: trip?.color || "#EA4335"
    })

    const content = pin.element
    content.style.opacity = '0'
    
    // Add animation end listener
    content.addEventListener('animationend', () => {
      content.classList.remove('drop')
      content.style.opacity = '1'
    })

    const marker = new AdvancedMarkerElement({
      position: { lat: post.latitude, lng: post.longitude },
      title: post.title,
      content
    })

    marker.addListener('click', () => {
      zoomOnPost(map, post)
      onPostSelect(post)
    })

    // Stagger the appearance - always lasts 2 seconds so drops are proportional to the posts.length
    const delay = (MAX_DROP_DELAY/posts.length) * index
    await new Promise(resolve => setTimeout(resolve, delay))
    marker.setMap(map)
    
    // Add drop class to trigger animation
    content.classList.add('drop')
    
    return marker
  })

  markers.push(...(await Promise.all(markerPromises)))
  return markers
}

const Map = ({ google, posts, trips, center, selectedTripId, onInitialized }: MapProps) => {
  const [selectedPost, setSelectedPost] = useState<TravelPost | null>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const googleMapRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<any[]>([])

  // Initialize map once
  useEffect(() => {
    if (!mapRef.current) return

    console.log('Initializing map')

    const map = new google.maps.Map(mapRef.current, {
      center,
      zoom: 2,
      mapId: '63bdf99d27e2be3e',
      gestureHandling: 'greedy',
      disableDefaultUI: true,
      zoomControl: true,
      streetViewControl: false,
      webglEnabled: true,  // Enable WebGL rendering
      webglContextAttributes: {
        antialias: true,  // Smoother rendering
        powerPreference: 'high-performance'
      }
    })

    console.log('Map initialized with object:', map)

    // Wait for map to be fully initialized
    const listener = map.addListener('tilesloaded', () => {
      console.log('Map fully loaded, storing reference')
      googleMapRef.current = map
      // Call the initialization callback
      onInitialized?.()
      // Remove listener since we don't need it anymore
      console.log('Removing listener')
      google.maps.event.removeListener(listener)

      // Initial marker creation after map is ready
      createMarkers(map, google, posts, trips, setSelectedPost).then(newMarkers => {
        markersRef.current = newMarkers
      })
    })

    return () => {
      markersRef.current.forEach(marker => marker.setMap(null))
      markersRef.current = []
      googleMapRef.current = null
    }
  }, []) // Only run once on mount

  // Handle marker updates when posts change
  useEffect(() => {
    const map = googleMapRef.current
    if (!map) return
    console.log('Updating markers for posts:', posts.length)

    const updateMarkers = async () => {
      // Clear existing markers
      markersRef.current.forEach(marker => marker.setMap(null))
      markersRef.current = []

      // Create new markers
      markersRef.current = await createMarkers(
        map,
        google,
        posts,
        trips,
        setSelectedPost
      )
    }

    updateMarkers()
  }, [posts, trips]) // Run when posts change and add trips to dependency array

  useEffect(() => {
    if (selectedTripId && googleMapRef.current) {
      const firstPost = posts.find(post => post.trip_id === selectedTripId)
      if (firstPost) {
        zoomOnPost(googleMapRef.current, firstPost)
      }
    }
  }, [selectedTripId])

  return (
    <>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      <PostDetails
        open={!!selectedPost}
        onClose={() => setSelectedPost(null)}
        post={selectedPost}
        trips={trips}
      />
    </>
  )
}

export default Map