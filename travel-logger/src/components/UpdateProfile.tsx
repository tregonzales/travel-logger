import { useState } from 'react'
import { Dialog, DialogTitle, DialogContent, TextField, DialogActions, Button } from '@mui/material'
import { updateProfile } from '../lib/api'

interface UpdateProfileProps {
  open: boolean
  onClose: () => void
}

/**
 * UpdateProfile Component
 * 
 * Modal dialog for updating user profile settings.
 * Currently handles username updates.
 * 
 * Structure:
 * +------------------------+
 * |   Update Profile    [X]| <- Modal title with close button
 * +------------------------+
 * |                        |
 * |  +-----------------+  |
 * |  | Username        |  | <- Auto-focused text input
 * |  | [           ]   |  |    Shows current username
 * |  +-----------------+  |
 * |                        |
 * |  [Cancel] [Update]    | <- Action buttons
 * +------------------------+
 * 
 * States:
 * 1. Initial - Shows current username
 * 2. Loading - During update
 * 3. Error - Shows in console
 * 4. Success - Closes modal
 * 
 * Validation:
 * - Username cannot be empty
 * - Update button disabled when:
 *   1. No username entered
 *   2. During loading state
 */

const UpdateProfile = ({ open, onClose }: UpdateProfileProps) => {
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!username) return
    setLoading(true)

    try {
      await updateProfile({
        username,
        avatar_url: undefined
      })
      onClose()
    } catch (error) {
      console.error('Error updating profile:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Update Profile</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Username"
          fullWidth
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          disabled={loading || !username}
        >
          Update
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default UpdateProfile 