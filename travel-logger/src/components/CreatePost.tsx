import { useState, useRef } from 'react'
import { 
  IconButton,
  Box,
  TextField,
  Button,
  Typography,
  Select,
  MenuItem,
  FormControl,
  Link,
  CircularProgress,
  Backdrop,
  Drawer,
  Stack,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers'
import { 
  XMarkIcon, 
  MapPinIcon, 
  PhotoIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'
import { Close as CloseIcon } from '@mui/icons-material'
import { createPost } from '../lib/api'
import { getCurrentPosition } from '../lib/geolocation'
import dayjs, { Dayjs } from 'dayjs'
import { TravelPost, TripsDict } from '../types'
import { supabase } from '../lib/supabaseClient'

interface CreatePostProps {
  open: boolean
  onClose: () => void
  onSuccess: (post: TravelPost) => void
  google: any
  center: { lat: number; lng: number }
  trips: TripsDict
}

const CreatePost = ({ open, onClose, onSuccess, google, center, trips }: CreatePostProps) => {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [location, setLocation] = useState(center)
  const [place, setPlace] = useState<{
    id: string;
    name: string;
    url: string;
  } | null>(null)
  const [date, setDate] = useState<Dayjs | null>(dayjs())
  const [tripId, setTripId] = useState<string | null>(null)
  const [images, setImages] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [predictions, setPredictions] = useState<google.maps.places.AutocompletePrediction[]>([])
  const [placesService, setPlacesService] = useState<google.maps.places.PlacesService | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [showSuccess, setShowSuccess] = useState(false)

  // Add initialization function
  const initializeAutocomplete = () => {
    if (google && searchInputRef.current && !placesService) {
      console.log('Initializing autocomplete on focus')
      
      // Create services
      const autocomplete = new google.maps.places.Autocomplete(searchInputRef.current, {
        fields: ['place_id', 'geometry', 'name', 'formatted_address', 'url'],
        types: ['establishment', 'geocode']
      })
      const service = new google.maps.places.AutocompleteService()
      const newPlacesService = new google.maps.places.PlacesService(document.createElement('div'))
      setPlacesService(newPlacesService)

      // Handle input changes for predictions
      const handleInput = () => {
        const value = searchInputRef.current?.value
        if (value) {
          service.getQueryPredictions(
            { input: value }, 
            (predictions: google.maps.places.AutocompletePrediction[] | null, status: google.maps.places.PlacesServiceStatus) => {
              console.log('Got predictions:', { status, count: predictions?.length })
              if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
                setPredictions(predictions.slice(0, 5))
              }
            }
          )
        } else {
          setPredictions([])
        }
      }

      searchInputRef.current.addEventListener('input', handleInput)

      // Handle place selection - THIS DOESNT DO ANYTHING SINCE WE HANDLE THE INPUT AND SHOWING PREDICTIONS AND SELECTING THEM WITH ONCLICK
      autocomplete.addListener('place_changed', () => {
        console.log('Place changed listener')
        const place = autocomplete.getPlace()
        if (place.geometry?.location) {
          setLocation({
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng()
          })
          setPlace({
            id: place.place_id || '',
            name: place.name || '',
            url: place.url || ''
          })
        }
      })
    }
  }

  const handleGetCurrentLocation = async () => {
    const position = await getCurrentPosition()
    setLocation(position)
    setPlace({
      id: '',
      name: 'Current Location',
      url: `https://maps.google.com/maps?q=${position.lat},${position.lng}`
    })
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const MAX_IMAGES = 3
    const files = Array.from(event.target.files || [])
    if (images.length + files.length > MAX_IMAGES) {
      alert(`Maximum ${MAX_IMAGES} images allowed`)
      return
    }
    setImages(current => [...current, ...files])
  }

  const handleRemoveImage = (index: number) => {
    setImages(current => current.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (!title || !location) return
    setLoading(true)
    setUploadProgress(0)

    try {
      // Upload images first
      const imageUrls: string[] = []
      const totalImages = images.length
      
      for (const [index, image] of images.entries()) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Not authenticated')
        
        //get file type
        const fileExt = image.name.split('.').pop()
        //insert only into the user's folder
        const fileName = `${user.id}/${crypto.randomUUID()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('travel-images')
          .upload(fileName, image)

        if (uploadError) throw uploadError
        imageUrls.push(fileName)
        setUploadProgress(((index + 1) / totalImages) * 100)
      }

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
        date: date?.format() ?? dayjs().format(),
        trip_id: tripId || undefined
      })

      // API returns array with single post
      const newPost = response[0]
      
      
      // Show success state for 2 seconds before closing
      setShowSuccess(true)
      setTimeout(() => {
        onSuccess(newPost)
        setShowSuccess(false)
        handleClose()
      }, 1000)
      
    } catch (error) {
      console.error('Error creating post:', error)
    } finally {
      setLoading(false)
      setUploadProgress(0)
    }
  }

  const resetForm = () => {
    setTitle('')
    setContent('')
    setPlace(null)
    setLocation(center)
    setDate(dayjs())
    setTripId(null)
    setImages([])
    setPredictions([])
    if (searchInputRef.current) {
      searchInputRef.current.value = ''
    }
  }

  const handleClose = () => {
    resetForm()
    // Clean up Places service and predictions
    setPlacesService(null)
    setPredictions([])
    if (searchInputRef.current) {
      searchInputRef.current.value = ''
    }
    onClose()
  }

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: { 
          width: '100%',
          height: '90vh',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16
        }
      }}
    >
      {/* Add loading overlay */}
      <Backdrop
        open={loading}
        sx={{ 
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
          flexDirection: 'column',
          gap: 2
        }}
      >
        <CircularProgress color="inherit" />
        <Typography>
          {uploadProgress > 0 
            ? `Uploading images... ${Math.round(uploadProgress)}%`
            : 'Creating post...'}
        </Typography>
      </Backdrop>

      {/* Success overlay */}
      <Backdrop
        open={showSuccess}
        sx={{ 
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
          flexDirection: 'column',
          gap: 2,
          bgcolor: 'success.dark'
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center',
          gap: 2 
        }}>
          <CheckCircleIcon width={48} />
          <Typography variant="h6">
            Post Created!
          </Typography>
        </Box>
      </Backdrop>

      <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={handleClose} size="small" sx={{ mr: 2 }}>
            <CloseIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flex: 1 }}>Create New Post</Typography>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!title || !location || loading}
          >
            Create Post
          </Button>
        </Box>

        <Stack spacing={3} sx={{ flex: 1 }}>
          <TextField
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            variant="standard"
            fullWidth
          />

          {/* Location Search */}
          <Box sx={{ position: 'relative' }}>
            <TextField
              placeholder="Search location"
              inputRef={searchInputRef}
              variant="standard"
              fullWidth
              onFocus={initializeAutocomplete}
              InputProps={{
                startAdornment: <MapPinIcon width={20} style={{ marginRight: 8 }} />
              }}
            />
            {predictions.length > 0 && (
              <Box sx={{ 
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
              }}>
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
                      if (searchInputRef.current) {
                        searchInputRef.current.value = prediction.description
                        setPredictions([])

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
                                url: place.url || ''
                              })
                            }
                          }
                        })
                      }
                    }}
                  >
                    <Typography>
                      <Box component="span" sx={{ fontWeight: 'bold' }}>
                        {prediction.structured_formatting.main_text}
                      </Box>
                      <Box component="span" sx={{ color: 'text.secondary', ml: 1 }}>
                        {prediction.structured_formatting.secondary_text}
                      </Box>
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
            <Button
              size="small"
              onClick={handleGetCurrentLocation}
              sx={{ position: 'absolute', right: 0, top: 0 }}
            >
              Use Current
            </Button>
          </Box>

          {/* Selected Location */}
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
                  if (searchInputRef.current) {
                    searchInputRef.current.value = ''
                  }
                }}
              >
                Remove
              </Button>
            </Box>
          )}

          {/* Trip Selection */}
          <FormControl variant="standard" size="small">
            <Select
              value={tripId || ''}
              onChange={(e) => setTripId(e.target.value as string)}
              displayEmpty
            >
              <MenuItem value="">No Trip</MenuItem>
              {Object.values(trips).map((trip) => (
                <MenuItem key={trip.id} value={trip.id}>
                  {trip.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Date Picker */}
          <DatePicker
            value={date}
            onChange={(newValue: Dayjs | null) => setDate(newValue || dayjs())}
            slotProps={{
              textField: {
                variant: 'standard',
                fullWidth: true
              }
            }}
          />

          {/* content */}
          <TextField
            placeholder="Content..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            multiline
            rows={3}
            variant="standard"
            fullWidth
          />

          {/* Image Upload */}
          <Box sx={{ 
            display: 'flex', 
            gap: 1,
            overflowX: 'auto',
            pb: 1
          }}>
            <IconButton 
              component="label" 
              sx={{ 
                border: '2px dashed',
                borderColor: 'primary.main',
                borderRadius: 1,
                width: 80,
                height: 80,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                color: 'primary.main',
                backgroundColor: 'action.hover',
                '&:hover': {
                  backgroundColor: 'action.selected'
                }
              }}
            >
              <PhotoIcon width={24} />
              <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                Add Photos
              </Typography>
              <input
                type="file"
                hidden
                accept="image/*"
                multiple
                onChange={handleImageUpload}
              />
            </IconButton>
            {images.map((image, index) => (
              <Box
                key={index}
                sx={{
                  position: 'relative',
                  width: 80,
                  height: 80,
                  flexShrink: 0
                }}
              >
                <img
                  src={URL.createObjectURL(image)}
                  alt={`Upload ${index + 1}`}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: 4
                  }}
                />
                <IconButton
                  size="small"
                  onClick={() => handleRemoveImage(index)}
                  sx={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    bgcolor: 'background.paper'
                  }}
                >
                  <XMarkIcon width={16} />
                </IconButton>
              </Box>
            ))}
          </Box>
        </Stack>
      </Box>
    </Drawer>
  )
}

export default CreatePost