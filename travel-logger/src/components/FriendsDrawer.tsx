import { useState } from 'react'
import { 
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
} from '@mui/material'
import {
  UserPlusIcon,
  UserIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import { Friendship } from '../types'
import { sendFriendshipRequest, respondToFriendshipRequest } from '../lib/api'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

interface FriendsDrawerProps {
  open: boolean
  onClose: () => void
  friendships: Friendship[]
  incomingRequests: Friendship[]
  outgoingRequests: Friendship[]
  onFriendshipUpdate: (newFriendship: Friendship) => void
  onNewRequest: (newRequest: Friendship) => void
}

const FriendsDrawer = ({ 
  open, 
  onClose, 
  friendships, 
  incomingRequests, 
  outgoingRequests,
  onFriendshipUpdate,
  onNewRequest
}: FriendsDrawerProps) => {
  const [addFriendOpen, setAddFriendOpen] = useState(false)
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [selectedRequest, setSelectedRequest] = useState<Friendship | null>(null)
  const [responseDialogOpen, setResponseDialogOpen] = useState(false)
  const [isResponding, setIsResponding] = useState(false)
  const [_, setSearchParams] = useSearchParams()

  const handleSendRequest = async () => {
    if (!username.trim()) {
      setError('Please enter a username')
      return
    }

    try {
      const newRequest = await sendFriendshipRequest({ receiver_username: username.trim() })
      console.log('New friend request:', {...newRequest, other_username: username.trim()})
      onNewRequest({...newRequest, other_username: username.trim()})
      setUsername('')
      setAddFriendOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send friend request')
    }
  }

  const handleRequestClick = (request: Friendship) => {
    setSelectedRequest(request)
    setResponseDialogOpen(true)
  }

  const handleRequestResponse = async (response: 'accept' | 'reject') => {
    if (!selectedRequest) return

    setIsResponding(true)
    try {
      const updatedFriendship = await respondToFriendshipRequest({ 
        friendship_id: selectedRequest.id,
        response 
      })

      console.log('updatedFriendship', updatedFriendship)

      // Add the username from the request to the updated friendship
      const enrichedFriendship = {
        ...updatedFriendship,
        other_username: selectedRequest.other_username
      }

      // If the request was accepted, update the local lists
      setResponseDialogOpen(false)
      setSelectedRequest(null)
      onFriendshipUpdate(enrichedFriendship)
      
    } catch (err) {
      console.error('Failed to respond to request:', err)
      // Could add an error toast here
    } finally {
      setIsResponding(false)
    }
  }

  const handleFriendClick = async (friendship: Friendship) => {
    const { data: { session } } = await supabase.auth.getSession()
    const myUserId = session?.user.id 
    const friendId = friendship.requester_id === myUserId
      ? friendship.receiver_id 
      : friendship.requester_id
    
    setSearchParams({ friendId })
    onClose()
  }

  return (
    <>
      <Drawer
        anchor="bottom"
        open={open}
        onClose={onClose}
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
          {/* Add Friend Button */}
          <ListItem>
            <Button 
              fullWidth 
              variant="contained" 
              startIcon={<UserPlusIcon width={20} height={20} />}
              onClick={() => setAddFriendOpen(true)}
              sx={{ my: 1 }}
            >
              Add Friend
            </Button>
          </ListItem>
          <Divider />

          {/* Incoming Requests Section */}
          {incomingRequests.length > 0 && (
            <>
              <ListItem>
                <Typography variant="subtitle2" color="text.secondary">
                  Incoming Friend Requests
                </Typography>
              </ListItem>
              {incomingRequests.map((request) => (
                <ListItem 
                  key={request.id}
                  onClick={() => handleRequestClick(request)}
                  sx={{
                    transition: 'background-color 0.2s',
                    '&:active': {
                      backgroundColor: 'rgba(0, 0, 0, 0.1)'
                    },
                    cursor: 'pointer'
                  }}
                >
                  <ListItemIcon>
                    <UserPlusIcon width={24} height={24} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={request.other_username}
                    secondary="Tap to respond"
                  />
                </ListItem>
              ))}
              <Divider />
            </>
          )}

          {/* Outgoing Requests Section */}
          {outgoingRequests.length > 0 && (
            <>
              <ListItem>
                <Typography variant="subtitle2" color="text.secondary">
                  Pending Requests
                </Typography>
              </ListItem>
              {outgoingRequests.map((request) => (
                <ListItem 
                  key={request.id}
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
                    primary={request.other_username}
                    secondary="Pending acceptance"
                  />
                </ListItem>
              ))}
              <Divider />
            </>
          )}

          {/* Friends Section */}
          <ListItem>
            <Typography variant="subtitle2" color="text.secondary">
              Friends
            </Typography>
          </ListItem>
          {friendships.length === 0 ? (
            <ListItem>
              <ListItemText 
                secondary="No friends yet"
                sx={{ color: 'text.secondary', textAlign: 'center' }}
              />
            </ListItem>
          ) : (
            friendships.map((friendship) => (
              <ListItem 
                key={friendship.id}
                onClick={() => handleFriendClick(friendship)}
                sx={{ cursor: 'pointer' }}
              >
                <ListItemIcon>
                  <UserIcon width={24} height={24} />
                </ListItemIcon>
                <ListItemText 
                    primary={friendship.other_username}
                    />
              </ListItem>
            ))
          )}
        </List>
      </Drawer>

      {/* Add Friend Dialog */}
      <Dialog 
        open={addFriendOpen} 
        onClose={() => {
          setAddFriendOpen(false)
          setUsername('')
          setError('')
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Add Friend</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1 }}>
            <TextField
              autoFocus
              fullWidth
              label="Username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                setError('')
              }}
              error={!!error}
              helperText={error}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setAddFriendOpen(false)
            setUsername('')
            setError('')
          }}>
            Cancel
          </Button>
          <Button onClick={handleSendRequest} variant="contained">
            Send Request
          </Button>
        </DialogActions>
      </Dialog>

      {/* Response Dialog */}
      <Dialog
        open={responseDialogOpen}
        onClose={() => !isResponding && setResponseDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Respond to Friend Request</DialogTitle>
        <DialogContent>
          <Typography>
            Respond to friend request from {selectedRequest?.other_username}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 2, gap: 2 }}>
          <Button
            onClick={() => handleRequestResponse('accept')}
            startIcon={<CheckIcon width={20} height={20} />}
            variant="contained"
            color="primary"
            disabled={isResponding}
          >
            Accept
          </Button>
          <Button
            onClick={() => handleRequestResponse('reject')}
            startIcon={<XMarkIcon width={20} height={20} />}
            variant="contained"
            color="error"
            disabled={isResponding}
          >
            Reject
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default FriendsDrawer 