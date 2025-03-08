import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { TripsDict, Friendship } from '../types'
import { 
  Box, 
  BottomNavigation, 
  BottomNavigationAction,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography
} from '@mui/material'
import {
  MapIcon,
  ListBulletIcon,
  PlusCircleIcon,
  UserGroupIcon,
  UserIcon,
  ArrowRightStartOnRectangleIcon as LogoutIcon
} from '@heroicons/react/24/outline'
import dayjs from 'dayjs'

interface BottomNavProps {
  onCreatePost: () => void
  onCreateTrip: () => void
  onProfile: () => void
  trips: TripsDict
  friendships: Friendship[]
  incomingRequests: Friendship[]
  outgoingRequests: Friendship[]
  onTripSelect: (tripId: string) => void
  handleLogout: () => void
}

const BottomNav = ({ onCreatePost, onCreateTrip, onProfile, trips, onTripSelect, handleLogout }: BottomNavProps) => {
  const [createMenuOpen, setCreateMenuOpen] = useState(false)
  const [tripsDrawerOpen, setTripsDrawerOpen] = useState(false)
  const [friendsDrawerOpen, setFriendsDrawerOpen] = useState(false)
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false)
  const [isCreateActive, setIsCreateActive] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const handleCreateClick = () => {
    setIsCreateActive(true)
    setCreateMenuOpen(true)
    // Reset active state after animation
    setTimeout(() => setIsCreateActive(false), 200)
  }

  const handleTripClick = (tripId: string) => {
    onTripSelect(tripId)
    setTripsDrawerOpen(false)
  }

  const handleFriendsClick = () => {
    setFriendsDrawerOpen(true)
  }

  const handleProfileClick = () => {
    setProfileDrawerOpen(true)
  }

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          pb: 'env(safe-area-inset-bottom)',
          backdropFilter: 'blur(10px)',
          backgroundColor: 'rgba(255, 255, 255, 0.9)'
        }}
      >
        <BottomNavigation
          value={location.pathname}
          sx={{ 
            height: 64,
            '& .MuiBottomNavigationAction-root': {
              transition: 'background-color 0.2s',
              '&:active': {
                backgroundColor: 'rgba(0, 0, 0, 0.1)'
              }
            }
          }}
        >
          <BottomNavigationAction
            label="Map"
            value="/map"
            onClick={() => navigate('/map')}
            icon={<Box component={MapIcon} sx={{ width: 24, height: 24 }} />}
          />
          <BottomNavigationAction
            label="Trips"
            value="/trips"
            onClick={() => setTripsDrawerOpen(true)}
            icon={<Box component={ListBulletIcon} sx={{ width: 24, height: 24 }} />}
          />
          <BottomNavigationAction
            label="Create"
            icon={<Box component={PlusCircleIcon} sx={{ width: 24, height: 24 }} />}
            onClick={handleCreateClick}
            sx={{ 
              '& .MuiBottomNavigationAction-label': { 
                color: 'primary.main' 
              },
              backgroundColor: isCreateActive ? 'rgba(0, 0, 0, 0.1)' : 'transparent',
              transition: 'background-color 0.2s'
            }}
          />
          <BottomNavigationAction
            label="Friends"
            value="/friends"
            onClick={handleFriendsClick}
            icon={<Box component={UserGroupIcon} sx={{ width: 24, height: 24 }} />}
          />
          <BottomNavigationAction
            label="Profile"
            value="/profile"
            onClick={handleProfileClick}
            icon={<Box component={UserIcon} sx={{ width: 24, height: 24 }} />}
          />
        </BottomNavigation>
      </Box>

      <Drawer
        anchor="bottom"
        open={createMenuOpen}
        onClose={() => setCreateMenuOpen(false)}
        PaperProps={{
          sx: { 
            width: '100%',
            height: '20vh',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16
          }
        }}
      >
        <List sx={{ pb: 'env(safe-area-inset-bottom)' }}>
          <ListItem 
            onClick={() => {
              setCreateMenuOpen(false)
              onCreatePost()
            }}
            sx={{
              transition: 'background-color 0.2s',
              '&:active': {
                backgroundColor: 'rgba(0, 0, 0, 0.1)'
              }
            }}
          >
            <ListItemIcon>
              <MapIcon width={24} height={24} />
            </ListItemIcon>
            <ListItemText primary="Create Post" />
          </ListItem>
          <ListItem 
            onClick={() => {
              setCreateMenuOpen(false)
              onCreateTrip()
            }}
            sx={{
              transition: 'background-color 0.2s',
              '&:active': {
                backgroundColor: 'rgba(0, 0, 0, 0.1)'
              }
            }}
          >
            <ListItemIcon>
              <ListBulletIcon width={24} height={24} />
            </ListItemIcon>
            <ListItemText primary="Create Trip" />
          </ListItem>
        </List>
      </Drawer>

      <Drawer
        anchor="bottom"
        open={tripsDrawerOpen}
        onClose={() => setTripsDrawerOpen(false)}
        PaperProps={{
          sx: { 
            width: '100%',
            height: '70vh',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16
          }
        }}
      >
        <List sx={{ 
          height: '100%',
          overflow: 'auto',
          pb: 'env(safe-area-inset-bottom)'
        }}>
          {Object.values(trips).map((trip) => (
            <ListItem 
              key={trip.id}
              onClick={() => handleTripClick(trip.id)}
              sx={{
                transition: 'background-color 0.2s',
                '&:active': {
                  backgroundColor: 'rgba(0, 0, 0, 0.1)'
                }
              }}
            >
              <ListItemIcon>
                <ListBulletIcon width={24} height={24} />
              </ListItemIcon>
              <ListItemText 
                primary={trip.title}
                secondary={`${dayjs(trip.start_date).format('MMM D')} - ${dayjs(trip.end_date).format('MMM D, YYYY')}`}
              />
            </ListItem>
          ))}
        </List>
      </Drawer>

      {/* Friends Coming Soon Drawer */}
      <Drawer
        anchor="bottom"
        open={friendsDrawerOpen}
        onClose={() => setFriendsDrawerOpen(false)}
        PaperProps={{
          sx: { 
            width: '100%',
            height: '70vh',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16
          }
        }}
      >
        <Box sx={{ 
          p: 4, 
          textAlign: 'center',
          pb: 'env(safe-area-inset-bottom)'
        }}>
          <UserGroupIcon width={48} height={48} style={{ marginBottom: 16 }} />
          <Typography variant="h6" gutterBottom>
            Friends Feature Coming Soon!
          </Typography>
          <Typography color="text.secondary">
            Share your travels with friends and see where they've been.
          </Typography>
        </Box>
      </Drawer>

      {/* Profile Options Drawer */}
      <Drawer
        anchor="bottom"
        open={profileDrawerOpen}
        onClose={() => setProfileDrawerOpen(false)}
        PaperProps={{
          sx: { 
            width: '100%',
            height: '20vh',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16
          }
        }}
      >
        <List sx={{ pb: 'env(safe-area-inset-bottom)' }}>
          <ListItem 
            onClick={() => {
              setProfileDrawerOpen(false)
              onProfile()
            }}
            sx={{
              transition: 'background-color 0.2s',
              '&:active': {
                backgroundColor: 'rgba(0, 0, 0, 0.1)'
              }
            }}
          >
            <ListItemIcon>
              <UserIcon width={24} height={24} />
            </ListItemIcon>
            <ListItemText 
              primary="Update Username"
              secondary="Change how your name appears to others"
            />
          </ListItem>
          <ListItem 
            onClick={() => {
              setProfileDrawerOpen(false)
              handleLogout()
            }}
            sx={{
              transition: 'background-color 0.2s',
              '&:active': {
                backgroundColor: 'rgba(0, 0, 0, 0.1)'
              }
            }}
          >
            <ListItemIcon>
              <LogoutIcon width={24} height={24} />
            </ListItemIcon>
            <ListItemText 
              primary="Logout"
              secondary="Sign out of your account"
            />
          </ListItem>
        </List>
      </Drawer>
    </>
  )
}

export default BottomNav 