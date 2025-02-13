import { useState } from 'react'
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  Paper,
  CircularProgress
} from '@mui/material'
import { supabase } from '../lib/supabaseClient'

interface PasswordResetFormProps {
  onSuccess: () => void
}

const PasswordResetForm = ({ onSuccess }: PasswordResetFormProps) => {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    // Validate password requirements
    const hasUpperCase = /[A-Z]/.test(password)
    const hasLowerCase = /[a-z]/.test(password)
    const hasNumbers = /\d/.test(password)
    const hasSymbols = /[!@#$%^&*(),.?":{}|<>]/.test(password)
    const isLongEnough = password.length >= 8

    if (!hasUpperCase || !hasLowerCase || !hasNumbers || !hasSymbols || !isLongEnough) {
      setError('Password must contain at least 8 characters, including uppercase, lowercase, numbers, and symbols')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.updateUser({ 
        password: password 
      })

      if (error) throw error

      setIsSuccess(true)
      // Show success state for 2 seconds before redirecting
      setTimeout(() => {
        onSuccess()
      }, 2000)
    } catch (err) {
      const error = err as Error
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ 
      minHeight: '100vh',
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#e3f2fd',
      padding: '16px'
    }}>
      <Paper sx={{ 
        p: 4, 
        width: '100%',
        maxWidth: '400px',
        display: 'flex',
        flexDirection: 'column',
        gap: 3
      }}>
        <Typography variant="h5" component="h1" align="center">
          Reset Your Password
        </Typography>

        {isSuccess ? (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Typography variant="h6" color="success.main" gutterBottom>
              Password Updated Successfully!
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Redirecting you to login...
            </Typography>
            <Button 
              variant="contained"
              onClick={onSuccess}
              fullWidth
            >
              Return to Login
            </Button>
          </Box>
        ) : (
          <>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <TextField
                label="New Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
              />

              <TextField
                label="Confirm Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                fullWidth
              />

              {error && (
                <Typography color="error" variant="body2">
                  {error}
                </Typography>
              )}

              <Button 
                type="submit"
                variant="contained"
                disabled={loading}
                fullWidth
                sx={{ mt: 2 }}
              >
                {loading ? <CircularProgress size={24} /> : 'Reset Password'}
              </Button>
            </form>

            <Typography variant="body2" color="text.secondary" gutterBottom>
              Password must contain:
            </Typography>
            <Box component="div" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
              <ul style={{ margin: '8px 0 0 20px' }}>
                <li>At least 8 characters</li>
                <li>Uppercase letters (A-Z)</li>
                <li>Lowercase letters (a-z)</li>
                <li>Numbers (0-9)</li>
                <li>Special characters (!@#$%^&*)</li>
              </ul>
            </Box>
          </>
        )}
      </Paper>
    </Box>
  )
}

export default PasswordResetForm 