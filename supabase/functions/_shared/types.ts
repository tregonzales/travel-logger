/**
 * Shared types for Supabase Edge Functions
 */

// User profile type
export interface Profile {
  id: string
  username?: string
  full_name?: string
  avatar_url?: string
  created_at?: string
  updated_at?: string
}

// Travel post type
export interface TravelPost {
  id?: string
  user_id?: string
  title: string
  content: string
  latitude: number
  longitude: number
  image_urls?: string[]
  place_id?: string
  place_name?: string
  place_url?: string
  date: string
  trip_id?: string
  created_at?: string
  updated_at?: string
}

//Trip type
export interface Trip {
  id?: string
  title: string
  content?: string
  start_date?: string
  end_date?: string
}

// Friendship type
export interface Friendship {
  id?: string
  requester_id: string
  receiver_id: string
  status: 'pending' | 'accepted' | 'rejected'
  requested_at?: string
  updated_at?: string
}