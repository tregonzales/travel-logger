import { Box } from '@mui/material'
import mainLogo from '../assets/main_logo.jpg'

const LoadingScreen = () => {

    return (
        <Box
            sx={{
                height: '100vh',
                width: '100vw',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
                position: 'relative',
                bgcolor: 'white'
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    gap: '50px',
                    position: 'absolute',
                    animation: 'slide linear 48s infinite',
                    animationFillMode: 'forwards',
                    '@keyframes slide': {
                        from: {
                            transform: 'translateX(-50%)',
                        },
                        to: {
                            transform: 'translateX(50%)',
                        }
                    }
                }}
            >
                {[...Array(24)].map((_, i) => (
                    <Box
                        key={i}
                        component="img"
                        src={mainLogo}
                        alt="Loading..."
                        sx={{
                            width: '50vw',
                            height: '20vh',
                            transform: 'scaleX(-1)',
                        }}
                    />
                ))}
            </Box>
        </Box>
    )
}

export default LoadingScreen 