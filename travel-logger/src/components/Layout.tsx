import { Box, Typography, Button } from '@mui/material'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { loadGoogleMaps } from './GoogleMapsLoader'
import { useSearchParams } from 'react-router-dom'
import { fetchPosts, fetchTrips, fetchFriendships, fetchProfile } from '../lib/api'
import { TravelPost, Trip, TripsDict, Friendship, Profile } from '../types'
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
  profile: Profile,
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
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)
  const [postToEdit, setPostToEdit] = useState<TravelPost | null>(null)
  const [tripToEdit, setTripToEdit] = useState<Trip | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()

  //if the url has a friendId param, we open the friends drawer
  const queryFriendId = searchParams.get('friendId')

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
    let mounted = true

    const loadEverything = async () => {
      try {
        console.log('Starting to load dependencies')
        
        // Load remaining dependencies
        const [google, posts, trips, position, friendshipData, profile] = await Promise.all([
          loadGoogleMaps(),
          // Use friendId from URL if present
          fetchPosts(queryFriendId || undefined),
          fetchTrips(queryFriendId || undefined).then(sortTripsDict),
          getCurrentPosition(),
          fetchFriendships(),
          fetchProfile()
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
            outgoingRequests: friendshipData.outgoing_requests,
            profile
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

    return () => {
      mounted = false
    }
  }, []) // Keep empty deps array for initial load

  // Add this effect after initial load effect
  useEffect(() => {
    // Skip if initial data hasn't loaded yet
    if (!loadedData) return
    
    const updateMapData = async () => {
      try {
        if (queryFriendId) {
          const [posts, trips] = await Promise.all([
            fetchPosts(queryFriendId),
            fetchTrips(queryFriendId).then(sortTripsDict)
          ])
          
          setLoadedData(current => ({
            ...current!,
            posts,
            trips
          }))
        } else {
          // Load user's own data when no friendId
          const [posts, trips] = await Promise.all([
            fetchPosts(),
            fetchTrips().then(sortTripsDict)
          ])
          
          setLoadedData(current => ({
            ...current!,
            posts,
            trips
          }))
        }
      } catch (error) {
        console.error('Error updating map data:', error)
      }
    }

    updateMapData()
  }, [queryFriendId]) // Run when friendId changes and after initial load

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

  const handlePostUpdateSuccess = (newPost: TravelPost, isDelete?: boolean) => {
    setLoadedData(current => {
      if (!current) return null
      return {
        ...current,
        posts: isDelete 
          ? current.posts.filter(post => post.id !== newPost.id)  // Remove the post if it's a deletion
          : [...current.posts.filter(post => post.id !== newPost.id), newPost]  // Update or add the post
      }
    })
    setCreatePostOpen(false)
  }

  const handleTripSuccess = (newTrip: Trip, isDelete?: boolean) => {
    setLoadedData(current => {
      if (!current) return null
      
      if (isDelete) {
        const { [newTrip.id]: _, ...remainingTrips } = current.trips
        return {
          ...current,
          trips: sortTripsDict(remainingTrips)
        }
      }

      // For create/update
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
    setTripToEdit(null)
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

  // First, add a helper function to get friend's username
  const getFriendUsername = (friendId: string, friendships: Friendship[]): string | undefined => {
    const friendship = friendships.find(f => 
      (f.requester_id === friendId || f.receiver_id === friendId)
    )

    const friendUsername = friendship?.other_username ? friendship.other_username : 'No username'
    return friendUsername
  }

  if (!loadedData) return null

  return (
    <Box sx={{ 
      width: '100vw',
      height: '100vh',
      position: 'relative',  // Create stacking context
      overflow: 'hidden'     // Prevent scrolling
    }}>
      {/* Friend View Banner */}
      {queryFriendId && loadedData && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            backgroundColor: 'primary.main',
            color: 'white',
            py: 1,
            px: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: 1
          }}
        >
          <Typography variant="subtitle1">
            Viewing {getFriendUsername(queryFriendId, loadedData.friendships)}'s World
          </Typography>
          <Button 
            variant="text" 
            color="inherit" 
            size="small"
            onClick={() => setSearchParams({})}
          >
            Back to My World
          </Button>
        </Box>
      )}

      {/* Adjust Map container to account for banner */}
      <Box sx={{ 
        position: 'absolute',
        top: queryFriendId ? '5vh' : 0, // Add top margin when banner is shown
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
          selectedPostId={selectedPostId}
          setSelectedTripId={setSelectedTripId}
          setSelectedPostId={setSelectedPostId}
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
          posts={loadedData.posts}
          friendships={loadedData.friendships}
          incomingRequests={loadedData.incomingRequests}
          outgoingRequests={loadedData.outgoingRequests}
          onTripSelect={setSelectedTripId}
          onPostSelect={setSelectedPostId}
          onEditTrip={(trip: Trip) => {
            setTripToEdit(trip)
            setCreateTripOpen(true)
          }}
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
        onSuccess={handlePostUpdateSuccess}
        google={loadedData.google}
        center={loadedData.center}
        trips={loadedData.trips}
        postToEdit={postToEdit}
      />
      <CreateTrip
        open={createTripOpen}
        onClose={() => {
          setCreateTripOpen(false)
          setTripToEdit(null)
        }}
        onSuccess={handleTripSuccess}
        tripToEdit={tripToEdit}
      />
      <UpdateProfile 
        open={profileOpen}
        onClose={() => setProfileOpen(false)} 
        profile={loadedData.profile}
      />
    </Box>
  )
}

export default Layout 