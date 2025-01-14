import { AppBar, Toolbar, Button, Box } from '@mui/material'
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import CreatePost from './CreatePost'
import UpdateProfile from './UpdateProfile'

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
const Layout = ({ children }: { children: React.ReactNode }) => {
  // State to control modal visibility
  const [createOpen, setCreateOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const refreshMap = () => {
    console.log('refreshMap called')
    setRefreshTrigger(prev => {
      const newValue = prev + 1
      console.log(`Setting refresh trigger: ${prev} -> ${newValue}`)
      return newValue
    })
  }

  const handleCreateSuccess = () => {
    console.log('Create success handler called')
    setCreateOpen(false)
    window.location.reload()
  }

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
        {children}           {/* Map component is rendered here */}
      </Box>

      {/* Modal Dialogs - Hidden by default */}
      <CreatePost 
        open={createOpen}
        onClose={() => setCreateOpen(false)} 
        onSuccess={handleCreateSuccess}
      />
      <UpdateProfile 
        open={profileOpen}   // Controls visibility
        onClose={() => setProfileOpen(false)} 
      />
    </>
  )
}

export default Layout 