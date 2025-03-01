import { Auth } from '@supabase/auth-ui-react'
import { supabase } from '../lib/supabaseClient'

const customTheme = {
  default: {
    colors: {
      brand: '#2196f3',
      brandAccent: '#1976d2',
      brandButtonText: 'white',
      inputBackground: 'white',
      inputText: '#1a1a1a',
      inputPlaceholder: '#757575',
      backgroundAccent: '#e3f2fd',  // Light blue background
      messageText: 'black',
      anchorTextColor: 'black',
      dividerBackground: 'black',
      inputLabel: 'black',
      messageTextDanger: '#d32f2f',
      foreground: 'black',  // Add this for labels above inputs
      social_provider_text: 'black',  // Add this for provider button text
      defaultButtonText: 'black',  // Add this for default button text color
      defaultButtonBackground: 'white'  // Add this for default button background
    },
    space: {
      spaceSmall: '4px',
      spaceMedium: '8px',
      spaceLarge: '16px',
    },
    borderWidths: {
      buttonBorderWidth: '1px',
      inputBorderWidth: '1px',
    },
    radii: {
      borderRadiusButton: '4px',
      buttonBorderRadius: '4px',
      inputBorderRadius: '4px',
    },
  }
}

const AuthPage = () => {
  return (
    <div style={{ 
      minHeight: '100vh',
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#e3f2fd',
      padding: '16px'
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        <Auth
          supabaseClient={supabase}
          providers={[]}
          appearance={{
            theme: customTheme,
            style: {
              container: {
                width: '100%'
              },
              button: {
                width: '100%',
                height: '40px',
                margin: '8px 0'
              },
              input: {
                width: '100%',
                height: '40px',
                margin: '4px 0',
                padding: '0 12px'
              },
              label: {
                color: 'black',
                padding: '0 0 8px'
              },
              anchor: {
                width: '100%',
                textAlign: 'center'
              }
            }
          }}
        />
      </div>
    </div>
  )
}

{/* <Auth
  supabaseClient={supabase}
  localization={{
    variables: {
      sign_up: {
        email_label: 'Email',
        password_label: 'Password',
        button_label: 'Create Account',
        link_text: 'Don\'t have an account? Sign up',
        confirmation_text: 'Check your email for the confirmation link',
      },
      sign_in: {
        email_label: 'Email',
        password_label: 'Password',
        button_label: 'Sign In',
        link_text: 'Already have an account? Sign in',
      },
      forgotten_password: {
        email_label: 'Email',
        button_label: 'Send Reset Instructions',
        confirmation_text: 'Check your email for the password reset link',
      },
      magic_link: {
        email_label: 'Email',
        button_label: 'Send Magic Link',
        confirmation_text: 'Check your email for the magic link',
      }
    }
  }}
/> */}

export default AuthPage 