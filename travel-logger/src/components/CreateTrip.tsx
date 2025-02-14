import { useState } from 'react'
import { 
  Box,
  Button,
  Drawer,
  IconButton,
  Stack,
  TextField,
  Typography 
} from '@mui/material'
import { Close as CloseIcon } from '@mui/icons-material'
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
      
      // Reset form
      setTitle('')
      setContent('')
      setStartDate(dayjs())  // Reset to today
      setEndDate(dayjs())    // Reset to today
      setColor('#3B82F6')
      setMarker('📍')
      
      onSuccess(newTrip)  // Call only once
      onClose()
    } catch (error) {
      console.error('Error creating trip:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { 
          width: '100%',
          height: '90vh',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16
        }
      }}
    >
      <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={onClose} size="small" sx={{ mr: 2 }}>
            <CloseIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flex: 1 }}>Create New Trip</Typography>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!title || !startDate || !endDate || loading}
          >
            Create Trip
          </Button>
        </Box>

        <Stack spacing={3} sx={{ flex: 1 }}>
          <TextField
            label="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            variant="standard"
            fullWidth
          />

          <TextField
            label="Description"
            value={content}
            onChange={e => setContent(e.target.value)}
            multiline
            rows={4}
            variant="standard"
            fullWidth
          />

          <Stack direction="row" spacing={2}>
            <DatePicker
              label="Start Date"
              value={startDate}
              onChange={setStartDate}
              slotProps={{
                textField: {
                  variant: 'standard',
                  fullWidth: true
                }
              }}
              sx={{ flex: 1 }}
            />
            <DatePicker
              label="End Date"
              value={endDate}
              onChange={setEndDate}
              slotProps={{
                textField: {
                  variant: 'standard',
                  fullWidth: true
                }
              }}
              sx={{ flex: 1 }}
            />
          </Stack>

          <Box>
            <TextField
              type="color"
              label="Trip Color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              variant="standard"
              sx={{ width: 200 }}
            />
          </Box>

          <TextField
            label="Marker Emoji"
            value={marker}
            onChange={e => setMarker(e.target.value)}
            helperText="Enter an emoji (e.g. 📍🌍✈️)"
            variant="standard"
            sx={{ width: 200 }}
          />
        </Stack>
      </Box>
    </Drawer>
  )
}

export default CreateTrip 