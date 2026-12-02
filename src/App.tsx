import { useRef } from 'react'
import { Box, Typography } from '@mui/material'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import CollectionsPanel from './components/CollectionsPanel/CollectionsPanel'
import RequestTabsManager, { type RequestTabsManagerRef } from './components/RequestTabsManager'
import Header from './components/Header'
import DataLoadAlert from './components/common/DataLoadAlert'
import type { RequestData } from './types/storage'

const App = () => {
    const tabsManagerRef = useRef<RequestTabsManagerRef>(null)

    const handleRequestClick = (requestData: RequestData) => {
        tabsManagerRef.current?.openRequest(requestData)
    }

    return (
        <ErrorBoundary>
            <Box>
                <Header />
                <DataLoadAlert />
                <Box sx={{ display: 'flex' }}>
                    <ErrorBoundary
                        fallback={
                            <Box sx={{ p: 2 }}>
                                <Typography color="error">
                                    Collections panel encountered an error
                                </Typography>
                            </Box>
                        }
                    >
                        <CollectionsPanel onRequestClick={handleRequestClick} />
                    </ErrorBoundary>
                    <ErrorBoundary
                        fallback={
                            <Box sx={{ p: 2, flex: 1 }}>
                                <Typography color="error">
                                    Request tabs encountered an error
                                </Typography>
                            </Box>
                        }
                    >
                        <RequestTabsManager ref={tabsManagerRef} />
                    </ErrorBoundary>
                </Box>
            </Box>
        </ErrorBoundary>
    )
}

export default App
