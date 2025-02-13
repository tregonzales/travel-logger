interface Position {
  lat: number
  lng: number
}

export const getCurrentPosition = async (): Promise<Position> => {
  console.log('Getting current position...')
  
  // Check permissions if API is available
  if (navigator.permissions) {
    const permission = await navigator.permissions.query({ name: 'geolocation' })
    console.log('Geolocation permission status:', permission.state)
  } else {
    console.log('Permissions API not available')
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('Successfully got position:', {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        })
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        })
      },
      (error) => {
        console.error('Geolocation error:', {
          code: error.code,
          message: error.message
        })
        console.log('Falling back to NYC coordinates')
        // Default to NYC
        resolve({
          lat: 40.7128,
          lng: -74.0060
        })
      },
      { 
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    )
  })
} 