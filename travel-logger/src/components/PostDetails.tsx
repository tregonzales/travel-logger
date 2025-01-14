import { Dialog, DialogContent, DialogTitle, Box, Typography, IconButton, Link } from '@mui/material'
import { Close as CloseIcon } from '@mui/icons-material'
import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import { supabase } from '../lib/supabaseClient'

interface PostDetailsProps {
  open: boolean
  onClose: () => void
  post: {
    id: string
    title: string
    content: string
    date: string
    image_urls?: string[]
    place_name?: string
    place_url?: string
    user_id: string
  } | null
}

const PostDetails = ({ open, onClose, post }: PostDetailsProps) => {
  const [currentImage, setCurrentImage] = useState(0)
  const [currentImageUrl, setCurrentImageUrl] = useState<string>('')
  const [images, setImages] = useState<string[]>([])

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

  console.log('PostDetails render:', { open, post })

  if (!post) {
    console.log('No post data')
    return null
  }

  console.log('Post images:', images)

  const handleNext = () => {
    setCurrentImage((prev) => (prev + 1) % images.length)
  }

  const handlePrev = () => {
    setCurrentImage((prev) => (prev - 1 + images.length) % images.length)
  }

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '1.25rem', fontWeight: 500 }}>{post.title}</div>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {images.length > 0 && (
          <Box sx={{ position: 'relative', mb: 2 }}>
            <Box
              component="img"
              src={currentImageUrl}
              alt={`Image ${currentImage + 1}`}
              sx={{
                width: '100%',
                maxHeight: '500px',
                objectFit: 'contain',
                borderRadius: 1,
                bgcolor: 'rgba(0,0,0,0.03)'
              }}
            />
            {images.length > 1 && (
              <>
                <IconButton
                  onClick={handlePrev}
                  sx={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)' }}
                >
                  {'<'}
                </IconButton>
                <IconButton
                  onClick={handleNext}
                  sx={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)' }}
                >
                  {'>'}
                </IconButton>
                <Box sx={{ position: 'absolute', bottom: 8, left: 0, right: 0, textAlign: 'center' }}>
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
        <Typography variant="body1" sx={{ mb: 2 }}>
          {post.content}
        </Typography>

        {/* Place and Date */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          {post.place_name && (
            <Link href={post.place_url} target="_blank" sx={{ color: 'primary.main' }}>
              {post.place_name}
            </Link>
          )}
          <Typography variant="body2" color="text.secondary">
            {dayjs(post.date).format('MMMM D, YYYY')}
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default PostDetails 