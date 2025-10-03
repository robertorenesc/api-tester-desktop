import { useState } from 'react'
import { Box } from '@mui/material'
import Header from './components/Header'
import MainMenu from './components/MainMenu'
import CollectionsPanel from './components/CollectionsPanel/CollectionsPanel'
import RequestTabsManager from './components/RequestTabsManager'

const App = () => {
    const [menuOpen, setMenuOpen] = useState(false)

    const handleMenuToggle = () => {
        setMenuOpen(!menuOpen)
    }

    const handleMenuClose = () => {
        setMenuOpen(false)
    }

    return (
        <Box>
            <Header onMenuClick={handleMenuToggle} />
            <MainMenu open={menuOpen} onClose={handleMenuClose} />
            <Box sx={{ display: 'flex' }}>
                <CollectionsPanel />
                <RequestTabsManager />
            </Box>
        </Box>
    )
}

export default App
