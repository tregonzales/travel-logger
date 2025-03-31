import { Drawer, Box, Typography, IconButton, Link } from '@mui/material'
import { Close as CloseIcon, Edit as EditIcon } from '@mui/icons-material'
import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import { supabase } from '../lib/supabaseClient'
import { TravelPost, TripsDict } from '../types'
import { useSwipeable } from 'react-swipeable'
import { useSearchParams } from 'react-router-dom'

interface PostDetailsProps {
  open: boolean
  onClose: () => void
  post: TravelPost | null
  trips?: TripsDict
  //need to add the edit button still and the API
  onEdit: (post: TravelPost) => void
}

const PostDetails = ({ open, onClose, post, trips, onEdit }: PostDetailsProps) => {
  const [currentImage, setCurrentImage] = useState(0)
  const [currentImageUrl, setCurrentImageUrl] = useState<string>('')
  const [images, setImages] = useState<string[]>([])
  const [searchParams] = useSearchParams()
  const friendId = searchParams.get('friendId')

  const handleClose = () => {
    setCurrentImage(0)
    setCurrentImageUrl('')
    setImages([])
    onClose()
  }

  useEffect(() => {
    if (!open) {
      handleClose()
    }
  }, [open])

  useEffect(() => {
    if (post) {
      setImages(post.image_urls || [])
    }
  }, [post])

  useEffect(() => {
    if (images[currentImage]) {
      const { data } = supabase.storage
        .from('travel-images')
        .getPublicUrl(images[currentImage])
      
      setCurrentImageUrl(data.publicUrl)
    }
  }, [currentImage, images])
  

  const handleNext = () => {
    setCurrentImage((prev) => (prev + 1) % images.length)
  }

  const handlePrev = () => {
    setCurrentImage((prev) => (prev - 1 + images.length) % images.length)
  }

  const handlers = useSwipeable({
    onSwipedLeft: () => handleNext(),
    onSwipedRight: () => handlePrev(),
    trackMouse: true,
    preventScrollOnSwipe: true
  })

  if (!post) {
    return null
  }

  // Get associated trip if it exists
  const trip = post.trip_id ? trips?.[post.trip_id] : undefined

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: {
          height: { xs: '80vh', sm: '90vh' },
          borderTopLeftRadius: '16px',
          borderTopRightRadius: '16px',
          overflow: 'auto'
        }
      }}
    >
      {/* Header */}
      <Box sx={{ 
        position: 'sticky',
        top: 0,
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        p: 2,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 1
      }}>
        <Typography variant="h6">{post?.title}</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {!friendId && (
            <IconButton onClick={() => onEdit(post)} size="small">
              <EditIcon />
            </IconButton>
          )}
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Content */}
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* Trip Information */}
        {trip && (
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1,
            bgcolor: 'background.paper',
            p: 1,
            borderRadius: 1,
            border: 1,
            borderColor: trip.color
          }}>
            <Typography sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <span>{trip.marker || '📍'}</span>
              {trip.title}
            </Typography>
            {trip.start_date && trip.end_date && (
              <Typography variant="caption" color="text.secondary">
                {`${dayjs(trip.start_date).format('MMM D')} - ${dayjs(trip.end_date).format('MMM D, YYYY')}`}
              </Typography>
            )}
          </Box>
        )}

        {/* Images */}
        {images.length > 0 && (
          <Box sx={{ 
            position: 'relative',
            margin: '-16px',
            width: 'calc(100% + 32px)',
          }}>
            <Box
              component="img"
              src={currentImageUrl}
              alt={`Image ${currentImage + 1}`}
              sx={{
                width: '100%',
                height: { xs: '50vh', sm: '60vh' },
                objectFit: 'contain',
                borderRadius: 1,
                bgcolor: 'rgba(0,0,0,0.03)',
                userSelect: 'none',
                WebkitUserSelect: 'none'
              }}
            />
            <Box 
              {...handlers}
              sx={{ 
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                cursor: images.length > 1 ? 'grab' : 'default'
              }}
            />
            {images.length > 1 && (
              <>
                <IconButton
                  onClick={handlePrev}
                  sx={{ 
                    position: 'absolute', 
                    left: 8, 
                    top: '50%', 
                    transform: 'translateY(-50%)',
                    bgcolor: 'rgba(255,255,255,0.8)',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.9)'
                    }
                  }}
                >
                  {'<'}
                </IconButton>
                <IconButton
                  onClick={handleNext}
                  sx={{ 
                    position: 'absolute', 
                    right: 8, 
                    top: '50%', 
                    transform: 'translateY(-50%)',
                    bgcolor: 'rgba(255,255,255,0.8)',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.9)'
                    }
                  }}
                >
                  {'>'}
                </IconButton>
                <Box sx={{ 
                  position: 'absolute', 
                  bottom: 8, 
                  left: 0, 
                  right: 0, 
                  textAlign: 'center',
                  bgcolor: 'rgba(255,255,255,0.8)',
                  py: 1
                }}>
                  {images.map((_, index) => (
                    <Box
                      key={index}
                      component="span"
                      sx={{
                        display: 'inline-block',
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: index === currentImage ? 'primary.main' : 'grey.300',
                        mx: 0.5,
                        cursor: 'pointer'
                      }}
                      onClick={() => setCurrentImage(index)}
                    />
                  ))}
                </Box>
              </>
            )}
          </Box>
        )}

        {/* Content */}
        <Typography variant="body1">
          {post?.content}
        </Typography>

        {/* Place and Date */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          mt: 'auto',
          pt: 2,
          borderTop: 1,
          borderColor: 'divider'
        }}>
          {post?.place_name && (
            <Link href={post.place_url} target="_blank" sx={{ color: 'primary.main' }}>
              {post.place_name}
            </Link>
          )}
          <Typography variant="body2" color="text.secondary">
            {dayjs(post?.date).format('MMMM D, YYYY')}
          </Typography>
        </Box>
      </Box>
    </Drawer>
  )
}

export default PostDetails 