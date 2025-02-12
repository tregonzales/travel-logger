import { useState } from 'react'
import { 
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers'
import dayjs, { Dayjs } from 'dayjs'
import { createTrip } from '../lib/api'
import { Trip } from '../types'

interface CreateTripProps {
  open: boolean
  onClose: () => void
  onSuccess: (trip: Trip) => void
}

const CreateTrip = ({ open, onClose, onSuccess }: CreateTripProps) => {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [startDate, setStartDate] = useState<Dayjs | null>(dayjs())
  const [endDate, setEndDate] = useState<Dayjs | null>(dayjs())
  const [color, setColor] = useState('#3B82F6') // Default blue color
  const [marker, setMarker] = useState('📍') // Default marker
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!title) return
    setLoading(true)

    try {
      const response = await createTrip({
        title,
        content,
        start_date: startDate?.format(),
        end_date: endDate?.format(),
        color,
        marker: marker || '📍' // Use default if empty
      })

      const newTrip = response[0]
      console.log('Trip created:', newTrip)
      onSuccess(newTrip)
      
    } catch (error) {
      console.error('Error creating trip:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="sm" 
      fullWidth
      sx={{
        '& .MuiDialog-container': {
          alignItems: 'center'
        },
        '& .MuiDialog-paper': {
          margin: { xs: '16px', sm: '32px' },
          width: { xs: 'calc(100% - 32px)', sm: '600px' },
          maxHeight: { xs: 'calc(100% - 32px)', sm: 'calc(100% - 64px)' },
          borderRadius: { xs: '12px', sm: '4px' }
        }
      }}
    >
      <DialogTitle>Create New Trip</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <TextField
            label="Description"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            multiline
            rows={3}
          />
          <DatePicker
            label="Start Date"
            value={startDate}
            onChange={(newValue) => setStartDate(newValue)}
          />
          <DatePicker
            label="End Date"
            value={endDate}
            onChange={(newValue) => setEndDate(newValue)}
          />
          <TextField
            label="Color"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            sx={{ width: 120 }}
          />
          <TextField
            label="Marker"
            value={marker}
            onChange={(e) => setMarker(e.target.value)}
            placeholder="Enter an emoji (e.g. 📍🌍✈️)"
            inputProps={{ maxLength: 8 }}
            helperText="Choose an emoji for map markers"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button 
          onClick={handleSubmit}
          disabled={!title || loading}
          variant="contained"
        >
          Create Trip
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CreateTrip 