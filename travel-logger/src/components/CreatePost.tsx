import { useState, useRef, useEffect } from 'react'  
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
  TrashIcon,
} from '@heroicons/react/24/outline'
import { Close as CloseIcon } from '@mui/icons-material'
import { createPost, deletePost, updatePost } from '../lib/api'
import { getCurrentPosition } from '../lib/geolocation'
import dayjs, { Dayjs } from 'dayjs'
import { TravelPost, TripsDict } from '../types'
import { supabase } from '../lib/supabaseClient'

interface CreatePostProps {
  open: boolean
  onClose: () => void
  onSuccess: (post: TravelPost, isDelete?: boolean) => void
  google: any
  center: { lat: number; lng: number }
  trips: TripsDict
  postToEdit: TravelPost | null
}

const CreatePost = ({ open, onClose, onSuccess, google, center, trips, postToEdit }: CreatePostProps) => {
  //use initial states if post to edit exists
  const [title, setTitle] = useState(postToEdit?.title || '')
  const [content, setContent] = useState(postToEdit?.content || '')
  const [location, setLocation] = useState({
    lat: postToEdit?.latitude || center.lat,
    lng: postToEdit?.longitude || center.lng
  })
  const [place, setPlace] = useState(postToEdit ? {
    id: postToEdit?.place_id || '',
    name: postToEdit?.place_name || '',
    url: postToEdit?.place_url || '',
  } : null)
  const [date, setDate] = useState<Dayjs | null>(dayjs(postToEdit?.date || dayjs()))
  const [tripId, setTripId] = useState<string | null>(postToEdit?.trip_id || null)
  //dont touch because no files to set initially anyway, but we need to handle deleting images at some point
  const [images, setImages] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [predictions, setPredictions] = useState<google.maps.places.AutocompletePrediction[]>([])
  const [placesService, setPlacesService] = useState<google.maps.places.PlacesService | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [showSuccess, setShowSuccess] = useState(false)
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([])

  useEffect(() => {
    console.log('postToEdit', postToEdit)
    if (postToEdit) {
      setTitle(postToEdit.title)
      setContent(postToEdit.content)
      setLocation({
        lat: postToEdit.latitude,
        lng: postToEdit.longitude
      })
      setPlace({
        id: postToEdit.place_id || '',
        name: postToEdit.place_name || '',
        url: postToEdit.place_url || ''
      })
      setDate(dayjs(postToEdit.date))
      console.log('postToEdit.trip_id', postToEdit.trip_id)
      setTripId(postToEdit.trip_id || null)
      
      // search input ref current doesnt exist until we focus on the input text box because thats how we initialize the autocomplete
      // instead we just set the placeholder value of the input text box to the place name if it exists
      if (searchInputRef.current && postToEdit.place_name) {
        searchInputRef.current.value = postToEdit.place_name
      }
    }
  }, [postToEdit])

  // Add initialization function and use initial values if post to edit exists
  const initializeAutocomplete = () => {
    if (google && searchInputRef.current && !placesService) {
      console.log('Initializing autocomplete on focus')

      if (postToEdit) {
        searchInputRef.current.value = postToEdit.place_name || ''
      }
      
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

  // this doesn't handle image uploading. it handles image selection, but we are not changing the name now lol
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const MAX_IMAGES = 10
    const files = Array.from(event.target.files || [])
    if (images.length + files.length - imagesToDelete.length > MAX_IMAGES) {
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

    if (postToEdit) {
      await handleUpdate()
    } else {
      await handleCreate()
    }
  }

  const handleDelete = async () => {
    if (!postToEdit) return

    try {
      setLoading(true)
      setIsDeleting(true)
      // handle images first
      let imageUrls = postToEdit.image_urls

      //first delete the images that are too be deleted
      if (imageUrls && imageUrls.length > 0) {
        const {error: deleteError} = await supabase.storage
          .from('travel-images')
          .remove(imageUrls)
        if (deleteError) throw deleteError
      }
      
      // Delete post
      await deletePost(postToEdit.id)
      
      // Show success state for 2 seconds before closing
      setShowSuccess(true)
      setTimeout(() => {
        onSuccess(postToEdit, true) // Pass true as second argument to indicate deletion
        setShowSuccess(false)
        setIsDeleting(false)
        handleClose()
      }, 1000)
      
    } catch (error) {
      console.error('Error deleting post:', error)
      setIsDeleting(false)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {

    if (!postToEdit) return

    try {
    // handle images first
    let imageUrls = postToEdit.image_urls
    const totalImages = images.length

    //first delete the images that are too be deleted, and do it shitty without checking if its all successful because im lazy rn
    if (imagesToDelete.length > 0) {
      const {error: deleteError} = await supabase.storage
        .from('travel-images')
        .remove(imagesToDelete)
        if (deleteError) throw deleteError

        //make the image urls array only the image urls that were not deleted
        imageUrls = imageUrls?.filter(url => !imagesToDelete.includes(url))
        setUploadProgress(10)
    }

    // now upload the new images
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
      imageUrls?.push(fileName)
      setUploadProgress(((index + 1) / totalImages) * 100)
    }
    
    
      // Create post and get the response
      const response = await updatePost({
        id: postToEdit.id,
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

  const handleCreate = async () => {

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
    setImagesToDelete([])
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
          bgcolor: (theme) => isDeleting ? theme.palette.error.dark : theme.palette.success.dark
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
            {isDeleting ? 'Post Deleted!' : (postToEdit ? 'Post Updated!' : 'Post Created!')}
          </Typography>
        </Box>
      </Backdrop>

      <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={handleClose} size="small" sx={{ mr: 2 }}>
            <CloseIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flex: 1 }}>{postToEdit ? 'Edit Post' : 'Create New Post'}</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {postToEdit && (
              <Button
                variant="outlined"
                color="error"
                startIcon={<TrashIcon width={20} />}
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
                    handleDelete()
                  }
                }}
              >
                Delete
              </Button>
            )}
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={!title || !location || loading}
            >
              {postToEdit ? 'Update Post' : 'Create Post'}
            </Button>
          </Box>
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
              placeholder={postToEdit ? postToEdit.place_name : "Search location"}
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
                        //COME BACK TO THIS FOR EDIT POST , SETTING PLACE AND LOCATION IS EASY BUT THE VALUE HERE MAYBE WEIRD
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

          {/* Trip Selection may also be weird */}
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

          {postToEdit?.image_urls && (
            <Box sx={{ 
              display: 'flex', 
              gap: 1,
              overflowX: 'auto',
              pb: 1,
              mb: 2
            }}>
              {postToEdit.image_urls
                .filter(url => !imagesToDelete.includes(url))
                .map((imageUrl, index) => {
                  const { data } = supabase.storage
                    .from('travel-images')
                    .getPublicUrl(imageUrl)

                  return (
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
                        src={data.publicUrl}
                        alt={`Existing ${index + 1}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: 4
                        }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this image?')) {
                            setImagesToDelete(prev => [...prev, imageUrl])
                          }
                        }}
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
                  )
              })}
            </Box>
          )}
        </Stack>
      </Box>
    </Drawer>
  )
}

export default CreatePost