import { useEffect, useState } from 'react'
import { Session } from '@supabase/supabase-js'
import { BrowserRouter } from 'react-router-dom'
import { LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { supabase } from './lib/supabaseClient'
import Auth from './components/Auth'
import Layout from './components/Layout'
import { Box, CircularProgress } from '@mui/material'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('Setting up auth listener')
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Handle both sign in and sign out
      if (event === 'SIGNED_IN') {
        console.log('User signed in')
        setSession(session)
      } else if (event === 'SIGNED_OUT') {
        console.log('User signed out')
        setSession(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <Box sx={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <BrowserRouter>
        {!session ? <Auth /> : <Layout />}
      </BrowserRouter>
    </LocalizationProvider>
  )
}

export default App
