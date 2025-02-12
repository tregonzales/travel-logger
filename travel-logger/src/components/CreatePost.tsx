import { useState, useRef, useEffect } from 'react'
import { 
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, Typography, Link, MenuItem
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers'
import dayjs, { Dayjs } from 'dayjs'
import { createPost } from '../lib/api'
import { supabase } from '../lib/supabaseClient'
import { TravelPost, TripsDict } from '../types'

interface CreatePostProps {
  open: boolean
  onClose: () => void
  onSuccess: (post: TravelPost) => void
  google: any
  center: { lat: number; lng: number }
  trips: TripsDict
}

const MAX_IMAGES = 3

/**
 * CreatePost Component
 * 
 * Modal dialog for creating new travel posts.
 * Includes image upload and location detection.
 * 
 * Structure:
 * +------------------------+
 * |  Create New Post    [X]| <- Title bar with close button
 * +------------------------+
 * |  +-----------------+  |
 * |  | Title           |  | <- Text input
 * |  +-----------------+  |
 * |  | Content         |  | <- Multiline text area
 * |  |                 |  |
 * |  +-----------------+  |
 * |  | [Get Location]  |  | <- Location controls
 * |  | Lat: [     ]    |  |
 * |  | Lng: [     ]    |  |
 * |  +-----------------+  |
 * |  | [Upload Image]  |  | <- Image upload button
 * |  | filename.jpg    |  | <- Shows selected file
 * |  +-----------------+  |
 * +------------------------+
 * | [Cancel]    [Create]  | <- Action buttons
 * +------------------------+
 */

const CreatePost = ({ open, onClose, onSuccess, google, center, trips }: CreatePostProps) => {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [images, setImages] = useState<File[]>([])
  const [location, setLocation] = useState({ lat: 0, lng: 0 })
  const [loading, setLoading] = useState(false)
  const [place, setPlace] = useState<{
    id: string;
    name: string;
    url: string;
    location: { lat: number; lng: number };
  } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [predictions, setPredictions] = useState<google.maps.places.AutocompletePrediction[]>([])
  const [placesService, setPlacesService] = useState<google.maps.places.PlacesService | null>(null)
  const [date, setDate] = useState<Dayjs>(dayjs())
  const [selectedTripId, setSelectedTripId] = useState<string | ''>('')

  const resetForm = () => {
    setTitle('')
    setContent('')
    setLocation({ lat: 0, lng: 0 })
    setImages([])
    setDate(dayjs())
    setSelectedTripId('')
    setPredictions([])
    setPlace(null)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  const handleSubmit = async () => {
    if (!title || !content) return
    setLoading(true)

    try {
      const imageUrls: string[] = []

      // Upload each image to Supabase Storage
      for (const image of images) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Not authenticated')
        
        const fileExt = image.name.split('.').pop()
        const fileName = `${user.id}/${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('travel-images')
          .upload(fileName, image)

        if (uploadError) throw uploadError
        imageUrls.push(fileName)
      }

      // Get user's timezone
      const userDate = dayjs(date)
        .set('hour', date.hour())
        .set('minute', date.minute())
        .set('second', date.second())

      // Create post and get the response
      const response = await createPost({
        title,
        content,
        latitude: location.lat,
        longitude: location.lng,
        image_urls: imageUrls,
        place_id: place?.id,
        place_name: place?.name,
        place_url: place?.url,
        date: userDate.format(),
        trip_id: selectedTripId || undefined
      })

      // API returns array with single post
      const newPost = response[0]
      console.log('Post created, calling onSuccess callback with:', newPost)
      onSuccess(newPost)
      resetForm()  // Reset form after successful creation
      
    } catch (error) {
      console.error('Error creating post:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (images.length + files.length > MAX_IMAGES) {
      alert(`Maximum ${MAX_IMAGES} images allowed`)
      return
    }
    setImages(prev => [...prev, ...files])
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const getCurrentLocation = () => {
    setPlace({
      id: '',
      name: '',
      url: '',
      location: {
        lat: center.lat,
        lng: center.lng
      }
    })
  }

  // Optional: Reset form when dialog is closed
  useEffect(() => {
    if (!open) {
      resetForm()
    }
  }, [open])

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
      TransitionProps={{
        onEntered: () => {
          if (google && inputRef.current) {
            console.log('Dialog transition complete, initializing autocomplete')
            
            // Create services
            const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
              fields: ['place_id', 'geometry', 'name', 'formatted_address', 'url'],
              types: ['establishment', 'geocode']
            })
            const service = new google.maps.places.AutocompleteService()
            const newPlacesService = new google.maps.places.PlacesService(document.createElement('div'))
            setPlacesService(newPlacesService)

            // Handle input changes for predictions
            inputRef.current.addEventListener('input', () => {
              const value = inputRef.current?.value
              if (value) {
                service.getQueryPredictions(
                  { input: value }, 
                  (predictions: google.maps.places.AutocompletePrediction[] | null, status: google.maps.places.PlacesServiceStatus) => {
                    if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
                      setPredictions(predictions.slice(0, 5))
                    }
                  }
                )
              } else {
                setPredictions([])
              }
            })

            // Handle place selection from autocomplete
            autocomplete.addListener('place_changed', () => {
              const place = autocomplete.getPlace()
              if (place.geometry?.location) {
                setLocation({
                  lat: place.geometry.location.lat(),
                  lng: place.geometry.location.lng()
                })
                setPlace({
                  id: place.place_id || '',
                  name: place.name || '',
                  url: place.url || '',
                  location: {
                    lat: place.geometry.location.lat(),
                    lng: place.geometry.location.lng()
                  }
                })
              }
            })
          }
        }
      }}
    >
      <DialogTitle>Create New Post</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField
            autoFocus
            margin="dense"
            label="Title"
            fullWidth
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <TextField
            margin="dense"
            label="Content"
            fullWidth
            multiline
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          
          <DatePicker
            label="Date"
            value={date}
            onChange={(newDate) => setDate(newDate || dayjs())}
            sx={{ mt: 2, width: '100%' }}
          />

          <TextField
            select
            label="Trip"
            value={selectedTripId}
            onChange={(e) => setSelectedTripId(e.target.value)}
            fullWidth
          >
            <MenuItem value="">No Trip</MenuItem>
            {Object.values(trips).map((trip) => (
              <MenuItem key={trip.id} value={trip.id}>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  <Typography>{trip.title}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {trip.start_date && trip.end_date 
                      ? `${dayjs(trip.start_date).format('MMM D')} - ${dayjs(trip.end_date).format('MMM D, YYYY')}`
                      : trip.start_date 
                        ? `From ${dayjs(trip.start_date).format('MMM D, YYYY')}`
                        : trip.end_date 
                          ? `Until ${dayjs(trip.end_date).format('MMM D, YYYY')}`
                          : 'No dates set'
                    }
                  </Typography>
                </Box>
              </MenuItem>
            ))}
          </TextField>

          {/* Location Search */}
          <Box sx={{ mt: 2, position: 'relative' }}>
            <TextField
              inputRef={inputRef}
              fullWidth
              label="Search for a place"
              placeholder="Start typing to see suggestions..."
              InputProps={{
                autoComplete: 'off',
                role: 'combobox',
                'aria-autocomplete': 'list'
              }}
              inputProps={{
                autoComplete: 'off',
                role: 'combobox',
                'aria-label': 'Search for a place'
              }}
            />
            
            {/* Predictions Dropdown */}
            {predictions.length > 0 && (
              <Box 
                sx={{ 
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bgcolor: 'background.paper',
                  boxShadow: 3,
                  borderRadius: 1,
                  mt: 0.5,
                  zIndex: 2000,
                  maxHeight: '300px',
                  overflow: 'auto'
                }}
              >
                {predictions.map((prediction) => (
                  <Box
                    key={prediction.place_id}
                    sx={{
                      p: 1.5,
                      cursor: 'pointer',
                      '&:hover': {
                        bgcolor: 'action.hover'
                      }
                    }}
                    onClick={() => {
                      if (inputRef.current) {
                        inputRef.current.value = prediction.description
                        setPredictions([]) // Clear predictions

                        // Get place details
                        placesService?.getDetails({
                          placeId: prediction.place_id,
                          fields: ['place_id', 'geometry', 'name', 'url', 'formatted_address']
                        }, (place, status) => {
                          if (status === google.maps.places.PlacesServiceStatus.OK && place) {
                            if (place.geometry?.location) {
                              setLocation({
                                lat: place.geometry.location.lat(),
                                lng: place.geometry.location.lng()
                              })
                              setPlace({
                                id: place.place_id || '',
                                name: place.name || '',
                                url: place.url || '',
                                location: {
                                  lat: place.geometry.location.lat(),
                                  lng: place.geometry.location.lng()
                                }
                              })
                            }
                          }
                        })
                      }
                    }}
                  >
                    <Typography key={`typography-${prediction.place_id}`}>
                      <Box 
                        component="span" 
                        sx={{ fontWeight: 'bold' }}
                        key={`main-${prediction.place_id}`}
                      >
                        {prediction.structured_formatting.main_text}
                      </Box>
                      <Box 
                        component="span" 
                        sx={{ color: 'text.secondary', ml: 1 }}
                        key={`secondary-${prediction.place_id}`}
                      >
                        {prediction.structured_formatting.secondary_text}
                      </Box>
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}

            {/* Selected Place */}
            {place && (
              <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Link 
                  href={place.url} 
                  target="_blank" 
                  sx={{ 
                    display: 'inline-flex',
                    alignItems: 'center',
                    fontSize: '0.875rem',
                    color: 'primary.main'
                  }}
                >
                  View on Maps
                </Link>
                <Button 
                  size="small" 
                  onClick={() => {
                    setPlace(null)
                    setLocation({ lat: 0, lng: 0 })
                    if (inputRef.current) {
                      inputRef.current.value = ''
                    }
                  }}
                >
                  Remove
                </Button>
              </Box>
            )}

            {/* Manual coordinates as fallback */}
            {!place && (
              <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                <Button 
                  variant="outlined" 
                  onClick={getCurrentLocation}
                >
                  Use Current Location
                </Button>
                <TextField
                  size="small"
                  label="Latitude"
                  type="number"
                  value={location.lat}
                  onChange={(e) => setLocation(prev => ({ ...prev, lat: Number(e.target.value) }))}
                />
                <TextField
                  size="small"
                  label="Longitude"
                  type="number"
                  value={location.lng}
                  onChange={(e) => setLocation(prev => ({ ...prev, lng: Number(e.target.value) }))}
                />
              </Box>
            )}
          </Box>

          {/* Updated Image Upload */}
          <Box sx={{ mt: 2 }}>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              style={{ display: 'none' }}
              id="image-upload"
            />
            <label htmlFor="image-upload">
              <Button 
                variant="outlined" 
                component="span"
                disabled={images.length >= MAX_IMAGES}
              >
                Upload Images ({images.length}/{MAX_IMAGES})
              </Button>
            </label>
            
            {/* Image Preview */}
            {images.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {images.map((image, index) => (
                  <Box 
                    key={index}
                    sx={{ 
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}
                  >
                    {image.name}
                    <Button 
                      size="small"
                      onClick={() => removeImage(index)}
                    >
                      Remove
                    </Button>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button 
          onClick={handleSubmit} 
          disabled={loading || !title || !content}
          variant="contained"
        >
          Create Post
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CreatePost 