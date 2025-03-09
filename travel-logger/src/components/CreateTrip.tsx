import { useState, useEffect } from 'react'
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
import { createTrip, updateTrip, deleteTrip } from '../lib/api'
import { Trip } from '../types'

interface CreateTripProps {
  open: boolean
  onClose: () => void
  onSuccess: (trip: Trip, isDelete?: boolean) => void
  tripToEdit?: Trip | null
}

const CreateTrip = ({ open, onClose, onSuccess, tripToEdit }: CreateTripProps) => {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [startDate, setStartDate] = useState<Dayjs | null>(dayjs())
  const [endDate, setEndDate] = useState<Dayjs | null>(dayjs())
  const [color, setColor] = useState('#3B82F6') // Default blue color
  const [marker, setMarker] = useState('📍') // Default marker
  const [loading, setLoading] = useState(false)

  // Reset form when tripToEdit changes
  useEffect(() => {
    if (tripToEdit) {
      setTitle(tripToEdit.title)
      setContent(tripToEdit.content || '')
      setStartDate(dayjs(tripToEdit.start_date))
      setEndDate(dayjs(tripToEdit.end_date))
      setColor(tripToEdit.color)
      setMarker(tripToEdit.marker || '📍')
    } else {
      // Reset form
      setTitle('')
      setContent('')
      setStartDate(dayjs())
      setEndDate(dayjs())
      setColor('#3B82F6')
      setMarker('📍')
    }
  }, [tripToEdit])

  const handleSubmit = async () => {
    if (!title) return
    setLoading(true)

    try {
      const tripData = {
        title,
        content,
        start_date: startDate?.format(),
        end_date: endDate?.format(),
        color,
        marker: marker || '📍'
      }

      let response
      if (tripToEdit) {
        response = await updateTrip({
          ...tripData,
          id: tripToEdit.id,
          user_id: tripToEdit.user_id
        })
      } else {
        response = await createTrip(tripData)
      }

      const newTrip = response[0]
      console.log('Trip created/updated:', newTrip)
      
      onSuccess(newTrip)
      onClose()
    } catch (error) {
      console.error('Error creating/updating trip:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!tripToEdit) return
    setLoading(true)

    try {
      const response = await deleteTrip(tripToEdit.id)
      console.log('Trip deleted:', response)
      onSuccess(tripToEdit, true)
      onClose()
    } catch (error) {
      console.error('Error deleting trip:', error)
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
          <Typography variant="h6" sx={{ flex: 1 }}>
            {tripToEdit ? 'Edit Trip' : 'Create New Trip'}
          </Typography>
          <Stack direction="row" spacing={1}>
            {tripToEdit && (
              <Button
                variant="outlined"
                color="error"
                onClick={handleDelete}
                disabled={loading}
              >
                Delete
              </Button>
            )}
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={!title || !startDate || !endDate || loading}
            >
              {tripToEdit ? 'Update' : 'Create'}
            </Button>
          </Stack>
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