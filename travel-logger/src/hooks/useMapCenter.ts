import { useState, useEffect } from 'react'

export const useMapCenter = () => {
  const [center, setCenter] = useState({ lat: 0, lng: 0 })

  useEffect(() => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCenter({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
      }
    )
  }, [])

  return center
} 