import { Box, Typography } from '@mui/material'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { loadGoogleMaps } from './GoogleMapsLoader'
import { fetchPosts, fetchTrips, fetchFriendships } from '../lib/api'
import { TravelPost, Trip, TripsDict, Friendship } from '../types'
import CreatePost from './CreatePost'
import CreateTrip from './CreateTrip'
import UpdateProfile from './UpdateProfile'
import Map from './Map'
import BottomNav from './BottomNav'
import dayjs from 'dayjs'
import { getCurrentPosition } from '../lib/geolocation'
import LoadingScreen from './LoadingScreen'

interface LoadedData {
  google: any
  posts: TravelPost[]
  trips: TripsDict
  center: { lat: number; lng: number }
  friendships: Friendship[],
  incomingRequests: Friendship[],
  outgoingRequests: Friendship[]
}

/**
 * Layout Component
 * 
 * Main layout wrapper that provides:
 * 1. Fixed top navigation bar (AppBar)
 * 2. Container for the map
 * 3. Modal dialogs for creating posts and editing profile
 * 
 * Structure:
 * +------------------------+
 * |     Fixed AppBar       | <- 64px height, fixed at top
 * +------------------------+
 * |                        |
 * |                        |
 * |      Map Content       | <- Fills remaining viewport
 * |                        |
 * |                        |
 * +------------------------+
 * |   Modals (hidden)      | <- Float above when shown
 * +------------------------+
 */
const Layout = () => {
  const [createPostOpen, setCreatePostOpen] = useState(false)
  const [createTripOpen, setCreateTripOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [loadedData, setLoadedData] = useState<LoadedData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mapInitialized, setMapInitialized] = useState(false)
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null)
  const [postToEdit, setPostToEdit] = useState<TravelPost | null>(null)

  //sort the trips by start date
  const sortTripsDict = (unsortedTrips: TripsDict): TripsDict => {
    const trips: TripsDict = {}
    Object.values(unsortedTrips)
      .sort((a, b) => dayjs(a.start_date).valueOf() - dayjs(b.start_date).valueOf())
      .forEach(trip => {
        trips[trip.id] = trip
      })
    return trips
  }

  // Load everything once on mount
  useEffect(() => {
    let mounted = true  // Track if component is mounted

    const loadEverything = async () => {
      try {
        console.log('Starting to load dependencies')
        
        // Load remaining dependencies
        const [google, posts, trips, position, friendshipData] = await Promise.all([
          loadGoogleMaps(),
          fetchPosts(),
          fetchTrips().then(sortTripsDict),
          getCurrentPosition(),
          fetchFriendships()
        ])

        if (mounted) {
          console.log('All dependencies loaded, updating state')
          setLoadedData({
            google,
            posts,
            trips,
            center: position,
            friendships: friendshipData.friends,
            incomingRequests: friendshipData.incoming_requests,
            outgoingRequests: friendshipData.outgoing_requests
          })
          setIsLoading(false)
        }
      } catch (err) {
        if (mounted) {
          console.error('Error loading dependencies:', err)
          setError(err instanceof Error ? err.message : 'An error occurred')
          setIsLoading(false)
        }
      }
    }

    loadEverything()

    // Cleanup function
    return () => {
      mounted = false
    }
  }, []) // Empty deps array - only run once on mount

  if (isLoading) {
    return <LoadingScreen />
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography color="error">{error}</Typography>
      </Box>
    )
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const handleCreateSuccess = (newPost: TravelPost) => {
    
    //if the new post is an update, we just remove the old version from the posts array
    setLoadedData(current => {
      if (!current) return null
      return {
        ...current,
        posts: [
          ...current.posts.filter(post => post.id !== newPost.id),
          newPost
        ]
      }
    })
    setCreatePostOpen(false)
  }

  const handleTripSuccess = (newTrip: Trip) => {
    setLoadedData(current => {
      if (!current) return null
      const updatedTrips = {
        ...current.trips,
        [newTrip.id]: newTrip
      }
      return {
        ...current,
        trips: sortTripsDict(updatedTrips)
      }
    })
    setCreateTripOpen(false)
  }

  const handleMapInitialized = () => {
    setMapInitialized(true)
  }

  const handleEditPost = (post: TravelPost) => {
    console.log('handleEditPost in layout', post)
    setPostToEdit(post)
    setCreatePostOpen(true)
  }

  const handleFriendshipUpdate = (newFriendship: Friendship) => {
    console.log('handleFriendshipUpdate in layout', newFriendship)
    setLoadedData(current => {
      if (!current) return null
      return {
        ...current,
        // Add to friendships list
        friendships: newFriendship.status === 'accepted' ? [...current.friendships, newFriendship] : current.friendships,
        // Remove from incoming requests regardless of status since if its accepted, it will be added to friendships. if rejected, we just remove and thats it.
        incomingRequests: current.incomingRequests.filter(
          request => request.id !== newFriendship.id
        )
      }
    })
  }

  const handleNewRequest = (newRequest: Friendship) => {
    console.log('handleNewRequest in layout', newRequest)
    setLoadedData(current => {
      if (!current) return null
      return {
        ...current,
        outgoingRequests: [...current.outgoingRequests, newRequest]
      }
    })
  }

  if (!loadedData) return null

  return (
    <Box sx={{ 
      width: '100vw',
      height: '100vh',
      position: 'relative',  // Create stacking context
      overflow: 'hidden'     // Prevent scrolling
    }}>
      {/* Map container takes full space */}
      <Box sx={{ 
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
      }}>
        <Map 
          google={loadedData.google}
          posts={loadedData.posts}
          trips={loadedData.trips}
          center={loadedData.center}
          selectedTripId={selectedTripId}
          onInitialized={handleMapInitialized}
          onEditPost={handleEditPost}
        />
      </Box>

      {/* Only render nav after map is initialized */}
      {mapInitialized && (
        <BottomNav
          onCreatePost={() => setCreatePostOpen(true)}
          onCreateTrip={() => setCreateTripOpen(true)}
          onProfile={() => setProfileOpen(true)}
          trips={loadedData.trips}
          friendships={loadedData.friendships}
          incomingRequests={loadedData.incomingRequests}
          outgoingRequests={loadedData.outgoingRequests}
          onTripSelect={setSelectedTripId}
          handleLogout={handleLogout}
          onFriendshipUpdate={handleFriendshipUpdate}
          onNewRequest={handleNewRequest}
        />
      )}

      {/* Modals float above everything */}
      <CreatePost 
        open={createPostOpen}
        onClose={() => {
          setCreatePostOpen(false)
          setPostToEdit(null)
        }} 
        onSuccess={handleCreateSuccess}
        google={loadedData.google}
        center={loadedData.center}
        trips={loadedData.trips}
        postToEdit={postToEdit}
      />
      <CreateTrip
        open={createTripOpen}
        onClose={() => setCreateTripOpen(false)}
        onSuccess={handleTripSuccess}
      />
      <UpdateProfile 
        open={profileOpen}
        onClose={() => setProfileOpen(false)} 
      />
    </Box>
  )
}

export default Layout 