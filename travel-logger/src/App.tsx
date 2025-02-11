import { useEffect, useState } from 'react'
import { Session } from '@supabase/supabase-js'
import { BrowserRouter } from 'react-router-dom'
import { supabase } from './lib/supabaseClient'
import { LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import Layout from './components/Layout'
import Auth from './components/Auth'

function useAuth() {
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    console.log('Setting up auth listener')
    
    // one day handle the rest of auth if needed: https://supabase.com/docs/reference/javascript/auth-onauthstatechange
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // Only handle sign in/out events
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        console.log('Auth state changed:', event)
        setSession(session)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  return session
}

function MainApp() {
  console.log('App rendering main app layout')
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </LocalizationProvider>
  )
}

function App() {
  console.log('app mounting')
  const session = useAuth()

  if (!session?.access_token) {
    return <Auth />
  }

  return <MainApp />
}

export default App
