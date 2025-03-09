export interface TravelPost {
  id: string
  title: string
  content: string
  latitude: number
  longitude: number
  user_id: string
  date: string
  image_urls?: string[]
  place_name?: string
  place_url?: string
  place_id?: string
  trip_id?: string
}

export interface Trip {
  id: string
  user_id: string
  title: string
  content?: string
  start_date?: string
  end_date?: string
  color: string
  marker?: string
  created_at?: string
}

// the trips dict is a dictionary of trips, where the key is the trip id and the value is the trip object
export type TripsDict = Record<string, Trip> 

export interface Friendship {
  id: string
  requester_id: string
  receiver_id: string
  other_username: string
  status: string
  requested_at: string
  updated_at: string
}

export interface FriendshipResponse {
  friends: Friendship[]
  incoming_requests: Friendship[]
  outgoing_requests: Friendship[]
}

export interface FriendshipRequest {
  receiver_username: string
}

export interface Profile {
  username: string
  avatar_url?: string
}