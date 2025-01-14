import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { supabase } from '../lib/supabaseClient'

/**
 * Auth Component
 * 
 * Login/Signup form using Supabase Auth.
 * Shows when user is not authenticated.
 * 
 * Structure:
 * +------------------------+
 * |      Travel Logger     | <- App title
 * +------------------------+
 * |                        |
 * |  +-----------------+  |
 * |  | Email:          |  | <- Email input
 * |  | [           ]   |  |
 * |  +-----------------+  |
 * |  | Password:       |  | <- Password input
 * |  | [           ]   |  |
 * |  +-----------------+  |
 * |                        |
 * |  [     Sign In     ]  | <- Primary action
 * |                        |
 * |  Don't have account?   | <- Toggle text
 * |  [     Sign Up     ]  | <- Secondary action
 * |                        |
 * +------------------------+
 * 
 * States:
 * 1. Sign In (default)
 * 2. Sign Up (when toggled)
 * 3. Loading (during auth)
 * 4. Error (shows message)
 */

function AuthComponent() {
  return (
    <Auth
      supabaseClient={supabase}
      appearance={{ theme: ThemeSupa }}
      providers={['google']}
    />
  )
}

export default AuthComponent 