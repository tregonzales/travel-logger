import { useEffect, useRef, useState } from 'react'
import PostDetails from './PostDetails'
import { TravelPost, TripsDict } from '../types'
import '../styles/map.css'  // Import at the top

interface MapProps {
  google: any
  posts: TravelPost[]
  trips: TripsDict
  center: { lat: number; lng: number }
  selectedTripId: string | null
  selectedPostId: string | null
  setSelectedTripId: (tripId: string) => void
  setSelectedPostId: (postId: string) => void
  onInitialized?: () => void  // Add optional callback
  onEditPost: (post: TravelPost) => void
}

const zoomOnPost = (map: google.maps.Map, post: TravelPost) => {
  map.setZoom(18)
  map.setCenter({ lat: post.latitude, lng: post.longitude })
  
}

// Pure function that requires all dependencies
const createMarkers = async (
  map: google.maps.Map,
  google: any,
  posts: TravelPost[],
  trips: TripsDict,
  onPostClick: (post: TravelPost) => void,
) => {
  const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary("marker") as any
  const markers: any[] = []
  const MAX_DROP_DELAY = 1500
  // Create all markers first but don't add them to map
  const markerPromises = posts.map(async (post, index) => {
    const trip = post.trip_id ? trips[post.trip_id] : undefined
    
    const pin = new PinElement({
      glyph: trip?.marker || "📍",
      glyphColor: "#000000", //for contrast?
      title: post.title,
      background: trip?.color || "#FF4444",
      borderColor: trip?.color || "#FF4444"
    })

    const content = pin.element
    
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
      onPostClick(post)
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

const Map = ({ google, posts, trips, center, selectedTripId, selectedPostId, setSelectedTripId, setSelectedPostId, onInitialized, onEditPost }: MapProps) => {
  const [selectedPost, setSelectedPost] = useState<TravelPost | null>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const googleMapRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<any[]>([])


  const handleEditPost = (post: TravelPost) => {
    //close the post details modal and then call onedit post
    setSelectedPost(null)
    onEditPost(post)
  }

  // Initialize map once
  useEffect(() => {
    if (!mapRef.current) return

    console.log('Initializing map')

    const map = new google.maps.Map(mapRef.current, {
      center,
      zoom: 2,
      // mapId: 'roadmap',
      mapId: '63bdf99d27e2be3e',
      renderingType: 'VECTOR',
      gestureHandling: 'greedy',
      isFractionalZoomEnabled: true,
      tiltInteractionEnabled: false,
      headingInteractionEnabled: false,
      clickableIcons: false,
      disableDefaultUI: true,
      zoomControl: false,
      streetViewControl: false,
      restriction: {                 // Prevent grey areas
        latLngBounds: {
          north: 85,
          south: -85,
          west: -180,
          east: 180
        },
        strictBounds: true
      },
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

  //when a post is selected, set the selectedPost as what we chose. I did it weirdly in here with the id bc I have no idea
  //if I call set from bottom nav, does it magically refernce the correct item? I doubt it, so pass the id through and find it in the list
  useEffect(() => {
    if (selectedPostId && googleMapRef.current) {
      const selectedPostFromBottomNav = posts.find(post => post.id === selectedPostId)
      if (selectedPostFromBottomNav) {
        zoomOnPost (googleMapRef.current, selectedPostFromBottomNav)
        setSelectedPost(selectedPostFromBottomNav)
      }
    }
  }, [selectedPostId])

  useEffect(() => {
    // Check HDR support
    const hdrSupported = window.matchMedia('(dynamic-range: high)').matches
    console.log('HDR Support:', hdrSupported)

    // Check P3 color space support
    const p3Supported = CSS.supports('color: color(display-p3 1 1 1)')
    console.log('P3 Color Space Support:', p3Supported)

    // Check if our HDR styles are applied
    const mapContainer = document.querySelector('.map-container')
    if (mapContainer) {
      const styles = window.getComputedStyle(mapContainer)
      console.log('Map Container Color:', styles.color)
      console.log('Map Container Background:', styles.backgroundColor)
    }
  }, [])

  const handlePostClose = () => {
    setSelectedPost(null)
    setSelectedPostId('')
    setSelectedTripId('')
  }

  return (
    <div className="map-container">
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      <PostDetails
        open={!!selectedPost}
        onClose={handlePostClose}
        post={selectedPost}
        trips={trips}
        onEdit={handleEditPost}
      />
    </div>
  )
}

export default Map