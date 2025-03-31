import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { TripsDict, Friendship, Trip, TravelPost } from '../types'
import { 
  Box, 
  BottomNavigation, 
  BottomNavigationAction,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
} from '@mui/material'
import {
  MapIcon,
  ListBulletIcon,
  PlusCircleIcon,
  UserGroupIcon,
  UserIcon,
  ArrowRightStartOnRectangleIcon as LogoutIcon,
  PencilIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline'
import dayjs from 'dayjs'
import FriendsDrawer from './FriendsDrawer'

interface BottomNavProps {
  onCreatePost: () => void
  onCreateTrip: () => void
  onProfile: () => void
  trips: TripsDict
  posts: TravelPost[]
  friendships: Friendship[]
  incomingRequests: Friendship[]
  outgoingRequests: Friendship[]
  onTripSelect: (tripId: string) => void
  onPostSelect: (postId: string) => void
  onEditTrip: (trip: Trip) => void
  handleLogout: () => void
  onFriendshipUpdate: (newFriendship: Friendship) => void
  onNewRequest: (newRequest: Friendship) => void
}

const BottomNav = ({ 
  onCreatePost, 
  onCreateTrip, 
  onProfile, 
  trips,
  posts, 
  friendships,
  incomingRequests,
  outgoingRequests,
  onTripSelect,
  onPostSelect,
  onEditTrip,
  handleLogout,
  onFriendshipUpdate,
  onNewRequest
}: BottomNavProps) => {
  const [createMenuOpen, setCreateMenuOpen] = useState(false)
  const [tripsDrawerOpen, setTripsDrawerOpen] = useState(false)
  const [friendsDrawerOpen, setFriendsDrawerOpen] = useState(false)
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false)
  const [isCreateActive, setIsCreateActive] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const friendId = searchParams.get('friendId')
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)

  const handleCreateClick = () => {
    setIsCreateActive(true)
    setCreateMenuOpen(true)
    // Reset active state after animation
    setTimeout(() => setIsCreateActive(false), 200)
  }

  const handleTripClick = (trip: Trip) => {
    setSelectedTrip(trip)
    //onTripSelect will be replaced by onPostSelect once the post drawer is ready. That way it zooms on the post, not the original trip first post zoom
    onTripSelect(trip.id)
  }

  const handlePostClick = (post: TravelPost) => {
    onPostSelect(post.id)
    // if you click on a post in a trip, chances are you may wanna keep looking at that trip. So maybe lets not set selected trip to null
    // setSelectedTrip(null)
    setTripsDrawerOpen(false)

  }

  const handleBackToTrips = () => {
    setSelectedTrip(null)
    onTripSelect('')
  }

  // Filter posts for selected trip
  const tripPosts = selectedTrip 
    ? posts.filter(post => post.trip_id === selectedTrip.id)
    : []

  const handleTripEdit = (e: React.MouseEvent, trip: Trip) => {
    e.stopPropagation() // Prevent trip selection
    onEditTrip(trip)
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
            onClick={() => {
              navigate('/map')
              setSearchParams({})
            }}
            icon={<Box component={MapIcon} sx={{ width: 24, height: 24 }} />}
          />
          <BottomNavigationAction
            label="Trips"
            value="/trips"
            onClick={() => setTripsDrawerOpen(true)}
            icon={<Box component={ListBulletIcon} sx={{ width: 24, height: 24 }} />}
          />
          {!friendId && (
            <BottomNavigationAction
            label="Create"
            icon={<Box component={PlusCircleIcon} sx={{ width: 24, height: 24 }} />}
            onClick={handleCreateClick}
            disabled={!!friendId}
            sx={{ 
              '& .MuiBottomNavigationAction-label': { 
                color: 'primary.main' 
              },
              backgroundColor: isCreateActive ? 'rgba(0, 0, 0, 0.1)' : 'transparent',
              transition: 'background-color 0.2s'
            }}
          />
          )}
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
        onClose={() => {
          setTripsDrawerOpen(false)
          setSelectedTrip(null)
        }}
        PaperProps={{
          sx: { 
            width: '100%',
            height: '70vh',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16
          }
        }}
      >
        {selectedTrip ? (
          // Show posts for selected trip
          <List sx={{ 
            height: '100%',
            overflow: 'auto',
            pb: 'env(safe-area-inset-bottom)'
          }}>
            <ListItem 
              onClick={handleBackToTrips}
              sx={{
                transition: 'background-color 0.2s',
                '&:active': {
                  backgroundColor: 'rgba(0, 0, 0, 0.1)'
                },
                borderBottom: '1px solid rgba(0, 0, 0, 0.12)'
              }}
            >
              <ListItemIcon>
                <ArrowLeftIcon width={24} height={24} />
              </ListItemIcon>
              <ListItemText 
                primary={selectedTrip.title}
                secondary={`${dayjs(selectedTrip.start_date).format('MMM D')} - ${dayjs(selectedTrip.end_date).format('MMM D, YYYY')}`}
              />
            </ListItem>
            {tripPosts.length > 0 ? (
              tripPosts.map((post) => (
                <ListItem 
                  key={post.id}
                  onClick={() => handlePostClick(post)}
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
                  <ListItemText 
                    primary={post.title}
                    secondary={dayjs(post.date).format('MMM D, YYYY')}
                  />
                </ListItem>
              ))
            ) : (
              <ListItem>
                <ListItemText 
                  primary="No posts in this trip"
                  secondary="Create a post and add it to this trip"
                />
              </ListItem>
            )}
          </List>
        ) : (
          // Show trips list
          <List sx={{ 
            height: '100%',
            overflow: 'auto',
            pb: 'env(safe-area-inset-bottom)'
          }}>
            {Object.values(trips).map((trip) => (
              <ListItem 
                key={trip.id}
                onClick={() => handleTripClick(trip)}
                sx={{
                  transition: 'background-color 0.2s',
                  '&:active': {
                    backgroundColor: 'rgba(0, 0, 0, 0.1)'
                  },
                  pr: 8
                }}
              >
                <ListItemIcon>
                  <ListBulletIcon width={24} height={24} />
                </ListItemIcon>
                <ListItemText 
                  primary={trip.title}
                  secondary={`${dayjs(trip.start_date).format('MMM D')} - ${dayjs(trip.end_date).format('MMM D, YYYY')}`}
                />
                {!friendId && (
                  <ListItemSecondaryAction>
                    <IconButton 
                      edge="end" 
                      onClick={(e) => handleTripEdit(e, trip)}
                      sx={{
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04)'
                        }
                      }}
                    >
                      <Box component={PencilIcon} sx={{ width: 20, height: 20 }} />
                    </IconButton>
                  </ListItemSecondaryAction>
                )}
              </ListItem>
            ))}
          </List>
        )}
      </Drawer>

      <FriendsDrawer 
        open={friendsDrawerOpen}
        onClose={() => setFriendsDrawerOpen(false)}
        friendships={friendships}
        incomingRequests={incomingRequests}
        outgoingRequests={outgoingRequests}
        onFriendshipUpdate={onFriendshipUpdate}
        onNewRequest={onNewRequest}
      />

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