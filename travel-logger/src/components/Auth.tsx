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
      padding: '16px'  // Add padding for mobile edges
    }}>
      <div style={{ 
        width: '100%', 
        maxWidth: '400px'  // Slightly smaller max-width
      }}>
        <Auth
          supabaseClient={supabase}
          providers={['google']}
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
                padding: '0 12px'  // Add padding inside inputs
              },
              label: {
                color: 'black',
                padding: '0 0 8px'  // Add space below labels
              },
              anchor: {
                width: '100%',
                textAlign: 'center'  // Center links
              }
            }
          }}
        />
      </div>
    </div>
  )
}

export default AuthPage 