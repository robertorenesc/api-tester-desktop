import { AppBar, Toolbar, Typography, Box } from '@mui/material'
import ApiIcon from '@mui/icons-material/Api'


const Header = () => {
    return (
        <AppBar
            position="static"
            sx={{
                // Make the entire AppBar draggable on Electron
                WebkitAppRegion: 'drag',
                // Add padding for macOS traffic lights
                pl: { xs: 0, md: window.electron ? 9 : 0 }
            }}
        >
            <Toolbar>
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
                    <ApiIcon sx={{ fontSize: 32 }} />
                    <Typography variant="h6" component="div">
                        API Tester
                    </Typography>
                </Box>
            </Toolbar>
        </AppBar>
    )
}

export default Header
