import { supabase } from './supabaseClient'

interface PostData {
  title: string
  content: string
  latitude: number
  longitude: number
  image_urls?: string[]
  place_id?: string
  place_name?: string
  place_url?: string
  date: string
}

interface ProfileData {
  username: string
  avatar_url?: string
}

const FUNCTION_URL = import.meta.env.VITE_FUNCTION_URL

export const createPost = async (data: PostData) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/posts`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to create post: ${error.details || error.error}`)
  }

  return response.json()
}

export const updateProfile = async (data: ProfileData) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/manage-profile`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to update profile: ${error.details || error.error}`)
  }

  return response.json()
}

export const fetchPosts = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  // Log request details
  console.log('Fetching posts:', {
    url: `${FUNCTION_URL}/posts`,
    token: session.access_token?.slice(0, 10) + '...',
    origin: {
      current: window.location.origin,
      href: window.location.href,
      host: window.location.host
    }
  })

  const response = await fetch(`${FUNCTION_URL}/posts`, {
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    }
  })
  
  console.log(response.ok)

  if (!response.ok) {
    const error = await response.json()
    console.error('Posts error:', {
      status: response.status,
      error,
      headers: Object.fromEntries(response.headers.entries()),
      origin: window.location.origin
    })
    throw new Error(`Failed to fetch posts: ${error.details || error.error}`)
  }

  const data = await response.json()
  console.log('Posts received:', {
    count: data?.length || 0,
    posts: data,
    origin: window.location.origin
  })
  
  return data
} 