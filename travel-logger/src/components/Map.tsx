import { useEffect, useRef, useState } from 'react'
import PostDetails from './PostDetails'
import { TravelPost, TripsDict } from '../types'

interface MapProps {
  google: any
  posts: TravelPost[]
  trips: TripsDict
  center: { lat: number; lng: number }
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
  
  for (const post of posts) {
    const trip = post.trip_id ? trips[post.trip_id] : undefined
    
    const pin = new PinElement({
      glyph: trip?.marker || "📍",  // Use trip marker or default
      title: post.title,
      background: trip?.color || "#EA4335",
      borderColor: trip?.color || "#EA4335"
    })

    const marker = new AdvancedMarkerElement({
      map,
      position: { lat: post.latitude, lng: post.longitude },
      title: post.title,
      content: pin.element
    })

    marker.addListener('click', () => onPostSelect(post))
    markers.push(marker)
  }

  return markers
}

const Map = ({ google, posts, trips, center }: MapProps) => {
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
      gestureHandling: "greedy",
      streetViewControl: false  // Disable Street View
    })

    // Wait for map to be fully initialized
    const listener = map.addListener('tilesloaded', () => {
      console.log('Map fully loaded, storing reference')
      googleMapRef.current = map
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