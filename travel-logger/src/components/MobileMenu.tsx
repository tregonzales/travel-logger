import { SpeedDial, SpeedDialAction } from '@mui/material'
import { Menu, Add, Map, PostAdd, Person, Logout } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'

interface MobileMenuProps {
  onCreatePost: () => void
  onCreateTrip: () => void
  onProfile: () => void
  onLogout: () => void
}

const MobileMenu = ({ onCreatePost, onCreateTrip, onProfile, onLogout }: MobileMenuProps) => {
  const navigate = useNavigate()

  const actions = [
    { icon: <Add />, name: 'Create Post', onClick: onCreatePost },
    { icon: <PostAdd />, name: 'Create Trip', onClick: onCreateTrip },
    { icon: <Person />, name: 'Profile', onClick: onProfile },
    { icon: <Logout />, name: 'Logout', onClick: onLogout }
  ]

  return (
    <SpeedDial
      ariaLabel="Mobile menu"
      sx={{
        position: 'fixed',
        top: 16,
        right: 16,
        '& .MuiFab-primary': { 
          width: 40, 
          height: 40,
          boxShadow: 1
        }
      }}
      icon={<Menu />}
      direction="down"
    >
      {actions.map((action) => (
        <SpeedDialAction
          key={action.name}
          icon={action.icon}
          onClick={action.onClick}
        />
      ))}
    </SpeedDial>
  )
}

export default MobileMenu 