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
} 