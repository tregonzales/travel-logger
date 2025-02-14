import { supabase } from '../lib/supabaseClient'

export const loadGoogleMaps = async () => {
  console.log('Loading Google Maps')
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('No auth session')

  const scriptUrl = new URL(`${import.meta.env.VITE_FUNCTION_URL}/maps-proxy`)
  scriptUrl.searchParams.append('libraries', 'places,marker')
    
  const response = await fetch(scriptUrl, {
    headers: {
      'Authorization': `Bearer ${session.access_token}`
    }
  })

  if (!response.ok) throw new Error(`Failed to fetch maps script: ${response.status}`)

  // Load base script
  const script = document.createElement('script')
  script.type = 'text/javascript'
  script.innerHTML = await response.text()
  document.head.appendChild(script)

  // Wait for base Google Maps
  await new Promise<void>((resolve) => {
    const check = () => window.google?.maps?.importLibrary 
      ? resolve() 
      : setTimeout(check, 100)
    check()
  })

  // Load required libraries
  await Promise.all([
    window.google.maps.importLibrary("places"),
    window.google.maps.importLibrary("marker"),
    window.google.maps.importLibrary("visualization")
  ])

  return window.google
}

declare global {
  interface Window {
    google: any
  }
} 