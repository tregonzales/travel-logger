import { useState } from 'react'
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  Link, 
  Paper,
  Alert,
  Snackbar
} from '@mui/material'
import { supabase } from '../lib/supabaseClient'
import mainLogo from '../assets/main_logo.jpg'
import LoadingScreen from './LoadingScreen'
type AuthMode = 'signin' | 'signup' | 'reset'

interface AuthProps {
  errorHash: string | null
}

const Auth = ({ errorHash }: AuthProps) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<AuthMode>('signin')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(errorHash)
  const [success, setSuccess] = useState<string | null>(null)


  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return

    setLoading(true)
    setError(null)
    
    try {
      switch (mode) {
        case 'signup':
          const { error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}`
            }
          })
          if (signUpError) throw signUpError
          setSuccess('Check your email for the confirmation link!')
          break

        case 'signin':
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password
          })
          if (signInError) throw signInError
          break

        case 'reset':
          const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/auth/reset-password`
          })
          if (resetError) throw resetError
          setSuccess('Check your email for the password reset link!')
          break
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        height: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        m: 0,
        p: 0
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          width: '100%',
          height: '100%',
          // maxWidth: 400
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 3
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          mb: 2,
          // width: '30%',
          // height: '30%'
          }}>
          <img 
            src={mainLogo} 
            alt="Travel Logger Logo"
            style={{
              width: '80vw',
              height: '30vh'
            }}
          />
        </Box>

        <Typography variant="h4" component="h1" textAlign="center" fontWeight="bold">
          {mode === 'signin' && 'Travel Logger'}
          {mode === 'signup' && 'Create Account'}
          {mode === 'reset' && 'Reset Password'}
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            required
            autoComplete="email"
          />

          {mode !== 'reset' && (
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              required
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          )}

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ 
              mt: 2,
              height: 48,
              bgcolor: 'primary.main',
              '&:hover': { bgcolor: 'primary.dark' }
            }}
          >
            {loading ? (
              <LoadingScreen />
              // <CircularProgress size={24} color="inherit" />
            ) : (
              mode === 'signin' ? 'Sign In' :
              mode === 'signup' ? 'Sign Up' :
              'Send Reset Link'
            )}
          </Button>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
          {mode === 'signin' && (
            <>
              <Link
                component="button"
                variant="body2"
                onClick={() => setMode('reset')}
                sx={{ color: 'primary.main' }}
              >
                Forgot your password?
              </Link>
              <Link
                component="button"
                variant="body2"
                onClick={() => setMode('signup')}
                sx={{ color: 'primary.main' }}
              >
                Need an account? Sign Up
              </Link>
            </>
          )}
          {(mode === 'signup' || mode === 'reset') && (
            <Link
              component="button"
              variant="body2"
              onClick={() => setMode('signin')}
              sx={{ color: 'primary.main' }}
            >
              Back to Sign In
            </Link>
          )}
        </Box>
      </Paper>

      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={() => setError(null)}
      >
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>

      <Snackbar 
        open={!!success} 
        autoHideDuration={6000} 
        onClose={() => setSuccess(null)}
      >
        <Alert severity="success" onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default Auth 