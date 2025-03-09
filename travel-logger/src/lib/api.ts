import { supabase } from './supabaseClient'
import { TravelPost, Trip, TripsDict, FriendshipRequest } from '../types'

interface ProfileData {
  username: string
  avatar_url?: string
}

const FUNCTION_URL = import.meta.env.VITE_FUNCTION_URL

export const createPost = async (data: Omit<TravelPost, 'id' | 'user_id'>) => {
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

export const updatePost = async (data: Omit<TravelPost, 'user_id'>) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/posts`, {
    method: 'PATCH',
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

export const fetchProfile = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/manage-profile`, {
    method: 'GET',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    },
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to update profile: ${error.details || error.error}`)
  }

  return response.json()
}

export const updateProfile = async (data: ProfileData) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/manage-profile`, {
    method: 'PATCH',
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

export const fetchPosts = async (friendId?: string) => {

  const queryParams = friendId ? `?friendId=${friendId}` : ''
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  // Log request details
  console.log('Fetching posts:', {
    url: `${FUNCTION_URL}/posts${queryParams}`,
    token: session.access_token?.slice(0, 10) + '...',
    origin: {
      current: window.location.origin,
      href: window.location.href,
      host: window.location.host
    }
  })

  const response = await fetch(`${FUNCTION_URL}/posts${queryParams}`, {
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

export const deletePost = async (postId: string) => {

  const queryParams = `?postId=${postId}`
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  // Log request details
    console.log('Deleting post:', {
    url: `${FUNCTION_URL}/posts${queryParams}`,
    token: session.access_token?.slice(0, 10) + '...',
    origin: {
      current: window.location.origin,
      href: window.location.href,
      host: window.location.host
    }
  })

  const response = await fetch(`${FUNCTION_URL}/posts${queryParams}`, {
    method: 'DELETE',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    }
  })
  
  console.log(response.ok)

  if (!response.ok) {
    const error = await response.json()
    console.error('Delete post error:', {
      status: response.status,
      error,
      headers: Object.fromEntries(response.headers.entries()),
      origin: window.location.origin
    })
    throw new Error(`Failed to delete post: ${error.details || error.error}`)
  }
  return response.json()
}

export const createTrip = async (data: Omit<Trip, 'id' | 'user_id'>) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/trips`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to create trip: ${error.details || error.error}`)
  }

  return response.json()
}

export const fetchTrips = async (friendId?: string) => {
  const queryParams = friendId ? `?friendId=${friendId}` : ''
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/trips${queryParams}`, {
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    }
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to fetch trips: ${error.details || error.error}`)
  }

  const trips = await response.json()
  
  // Transform array into dictionary
  const tripsDict = trips.reduce((acc: TripsDict, trip: Trip) => {
    acc[trip.id] = trip
    return acc
  }, {})

  console.log('Trips received:', {
    count: trips.length,
    tripsDict,
    origin: window.location.origin
  })
  
  return tripsDict
} 

export const sendFriendshipRequest = async (data: FriendshipRequest) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/friends/send-request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to send friendship request: ${error.details || error.error}`)
  }

  return response.json()
}

export const fetchFriendships= async () => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/friends/get-friends`, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    }
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to fetch friendships: ${error.details || error.error}`)
  }

  return response.json()
}

export const respondToFriendshipRequest = async (data: {friendship_id: string, response: 'accept' | 'reject'}) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/friends/respond-to-request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to respond to friendship request: ${error.details || error.error}`)
  }

  const result = await response.json()
  console.log('respondToFriendshipRequest result', result)
  return result
}

export const updateTrip = async (data: Trip) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/trips`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to update trip: ${error.details || error.error}`)
  }

  return response.json()
}

export const deleteTrip = async (tripId: string) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${FUNCTION_URL}/trips?tripId=${tripId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    }
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to delete trip: ${error.details || error.error}`)
  }

  return response.json()
}
