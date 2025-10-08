import { useRef } from 'react'
import { Box } from '@mui/material'
import CollectionsPanel from './components/CollectionsPanel/CollectionsPanel'
import RequestTabsManager, { type RequestTabsManagerRef } from './components/RequestTabsManager'
import Header from './components/Header'
import type { RequestData } from './types/storage'

const App = () => {
    const tabsManagerRef = useRef<RequestTabsManagerRef>(null)

    const handleRequestClick = (requestData: RequestData) => {
        tabsManagerRef.current?.openRequest(requestData)
    }

    return (
        <Box>
            <Header />
            <Box sx={{ display: 'flex' }}>
                <CollectionsPanel onRequestClick={handleRequestClick} />
                <RequestTabsManager ref={tabsManagerRef} />
            </Box>
        </Box>
    )
}

export default App
