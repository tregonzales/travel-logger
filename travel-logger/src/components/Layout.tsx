import { AppBar, Toolbar, Button, Box, CircularProgress, Typography } from '@mui/material'
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { loadGoogleMaps } from './GoogleMapsLoader'
import { fetchPosts } from '../lib/api'
import { TravelPost } from '../types'
import CreatePost from './CreatePost'
import UpdateProfile from './UpdateProfile'
import Map from './Map'

interface LoadedData {
  google: any
  posts: TravelPost[]
  center: { lat: number; lng: number }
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
  const [createOpen, setCreateOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [loadedData, setLoadedData] = useState<LoadedData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load everything once on mount
  useEffect(() => {
    let mounted = true  // Track if component is mounted

    const loadEverything = async () => {
      try {
        console.log('Starting to load dependencies')
        // Load all dependencies in parallel
        const [google, posts, position] = await Promise.all([
          loadGoogleMaps(),
          fetchPosts(),
          new Promise<GeolocationPosition | null>((resolve) => 
            navigator.geolocation?.getCurrentPosition(resolve, () => resolve(null))
          )
        ])

        // Only update state if component is still mounted
        if (mounted) {
          console.log('All dependencies loaded, updating state')
          setLoadedData({
            google,
            posts,
            center: position ? {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            } : { lat: 0, lng: 0 }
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
    console.log('First mount and showing progress circle')
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    )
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
    setLoadedData(current => {
      if (!current) return null
      return {
        ...current,
        posts: [...current.posts, newPost]
      }
    })
    setCreateOpen(false)
  }

  if (!loadedData) return null

  return (
    <>
      {/* Top Navigation Bar */}
      <AppBar position="fixed">
        {/* Toolbar contains buttons, aligned to right with 16px gaps */}
        <Toolbar sx={{ justifyContent: 'flex-end', gap: 2 }}>
          <Button 
            color="inherit"  // White text
            onClick={() => setCreateOpen(true)}
          >
            Add Post
          </Button>
          <Button 
            color="inherit" 
            onClick={() => setProfileOpen(true)}
          >
            Edit Profile
          </Button>
          <Button 
            color="inherit"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {/* Main Content Container */}
      <Box sx={{ 
        position: 'fixed',    // Fixed positioning relative to viewport
        top: '64px',         // Start below AppBar
        left: 0,             // Full width
        right: 0,            // Full width
        bottom: 0,           // Stretch to bottom
        overflow: 'hidden'   // Prevent scrolling
      }}>
        <Map 
          google={loadedData.google}
          posts={loadedData.posts}
          center={loadedData.center}
        />
      </Box>

      {/* Modal Dialogs - Hidden by default */}
      <CreatePost 
        open={createOpen}
        onClose={() => setCreateOpen(false)} 
        onSuccess={handleCreateSuccess}
        google={loadedData.google}
        center={loadedData.center}
      />
      <UpdateProfile 
        open={profileOpen}   // Controls visibility
        onClose={() => setProfileOpen(false)} 
      />
    </>
  )
}

export default Layout 