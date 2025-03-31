import { useEffect, useState } from 'react'
import { Session } from '@supabase/supabase-js'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { supabase } from './lib/supabaseClient'
import Auth from './components/Auth'
import Layout from './components/Layout'
import { Box } from '@mui/material'
import PasswordResetForm from './components/PasswordResetForm'
import LoadingScreen from './components/LoadingScreen'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isResettingPassword, setIsResettingPassword] = useState(false)
  const [errorHash, setErrorHash] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    // First check URL parameters for recovery
    const params = new URLSearchParams(window.location.hash.slice(1))
    const isRecovery = params.get('type') === 'recovery'

    const errorHash = params.get('error_description')
    if (errorHash) {
      console.log('Error hash detected:', errorHash)
      setErrorHash(errorHash)
    }
    
    if (isRecovery) {
      console.log('Recovery flow detected')
      setIsResettingPassword(true)
    }

    // Then get session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Session initialized:', session?.user?.email)
      setSession(session)
      setLoading(false)
    })

    // Finally set up auth listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth event:', event, 'at route:', location.pathname)
      
      if (event === 'SIGNED_OUT') {
        setSession(null)
        setIsResettingPassword(false)
      } else if (event === 'PASSWORD_RECOVERY') {
        console.log('Password recovery detected')
        setSession(session)
        setIsResettingPassword(true)
        navigate('/password-reset')
      } else if (event === 'SIGNED_IN') {
        setSession(session)
        if (!isResettingPassword && location.pathname === '/auth') {
          // signed in triggers whenever the user signs in or simply clicks on their browser tab. 
          // so we only should be navigating them when they first sign in.
          navigate('/map')
        }
      }
    })

    return () => subscription.unsubscribe()
  }, [location.pathname])

  if (loading) {
    return (
      <Box sx={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <LoadingScreen />
      </Box>
    )
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Routes>
        {/* Auth routes */}
        <Route 
          path="/auth" 
          element={!session ? <Auth errorHash={errorHash} /> : <Navigate to="/map" />} 
        />

        <Route 
          path="/password-reset"
          element={
            session && isResettingPassword 
              ? <PasswordResetForm 
                  onSuccess={async () => {
                    setIsResettingPassword(false)
                    setSession(null)
                    await supabase.auth.signOut()
                  }} 
                />
              : <Navigate to="/auth" />
          }
        />

        {/* Protected routes */}
        <Route 
          path="/map" 
          element={session ? <Layout /> : <Navigate to="/auth" />} 
        />

        {/* Root redirect */}
        <Route 
          path="/" 
          element={<Navigate to="/map" />} 
        />

        {/* 404 catch-all */}
        <Route 
          path="*" 
          element={<Navigate to="/map" />} 
        />
      </Routes>
    </LocalizationProvider>
  )
}

export default App
