import { AppBar, Toolbar, Typography, Box } from '@mui/material'
import ApiIcon from '@mui/icons-material/Api'
import { HEADER_HEIGHT } from '../theme'

// On macOS the native window buttons (traffic lights) sit inside the header,
// at trafficLightPosition in electron/main.ts. Keep the header content clear of them.
const TRAFFIC_LIGHTS_CLEARANCE = window.electron?.platform === 'darwin' ? 80 : 0


const Header = () => {
    return (
        <AppBar
            position="static"
            sx={{
                // Make the entire AppBar draggable on Electron
                WebkitAppRegion: 'drag',
                // Leave room for the macOS traffic lights at every window width
                pl: `${TRAFFIC_LIGHTS_CLEARANCE}px`
            }}
        >
            <Toolbar disableGutters sx={{ minHeight: { xs: HEADER_HEIGHT, sm: HEADER_HEIGHT }, pr: 2 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        // Make this area draggable
                        WebkitAppRegion: 'drag',
                        flexGrow: 1
                    }}
                >
                    <ApiIcon sx={{ fontSize: 24 }} />
                    <Typography variant="subtitle1" component="div" sx={{ fontWeight: 500 }}>
                        API Tester
                    </Typography>
                </Box>
            </Toolbar>
        </AppBar>
    )
}

export default Header
