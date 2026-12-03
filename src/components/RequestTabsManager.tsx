import { useState, useImperativeHandle, forwardRef } from 'react'
import { Box, Tabs, Tab, Button } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import RequestPanel from './RequestPanel/RequestPanel'
import VariablesDialog from './VariablesDialog/VariablesDialog'
import EnvironmentSelector from './EnvironmentSelector'
import type { RequestData } from '../types/storage'
import { TAB_HEIGHT } from '../theme'
import ImportCurlDialog from './ImportCurlDialog/ImportCurlDialog'
import { parseCurl } from '../services/CurlParser'

interface RequestTab {
    id: string
    name: string
    /** Saved request the tab was opened from. Each tab's RequestPanel stays mounted,
     *  so its live state survives tab switches without being lifted up here. */
    requestData?: RequestData
}

export interface RequestTabsManagerRef {
    openRequest: (requestData: RequestData) => void
}

const RequestTabsManager = forwardRef<RequestTabsManagerRef>((_props, ref) => {
    const [tabs, setTabs] = useState<RequestTab[]>([
        { id: crypto.randomUUID(), name: 'Request 1' }
    ])
    const [activeTab, setActiveTab] = useState(0)
    const [variablesDialogOpen, setVariablesDialogOpen] = useState(false)
    // `key` remounts the dialog so each opening starts from its own command/error
    const [importDialog, setImportDialog] = useState<{ key: string; command?: string; error?: string } | null>(null)

    const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setActiveTab(newValue)
    }

    const handleAddTab = () => {
        const newTab: RequestTab = {
            id: crypto.randomUUID(),
            name: `Request ${tabs.length + 1}`
        }
        setTabs([...tabs, newTab])
        setActiveTab(tabs.length)
    }

    const openRequest = (requestData: RequestData) => {
        // Check if tab with this name already exists
        const existingTabIndex = tabs.findIndex(tab => tab.name === requestData.title)

        if (existingTabIndex !== -1) {
            // Tab already exists, just switch to it
            setActiveTab(existingTabIndex)
            return
        }

        // Create new tab with request data
        const newTab: RequestTab = {
            id: crypto.randomUUID(),
            name: requestData.title,
            requestData
        }
        setTabs([...tabs, newTab])
        setActiveTab(tabs.length)
    }

    /** Always opens a new tab, even if one with the same title exists (imports). */
    const openImportedRequest = (requestData: RequestData) => {
        setTabs(prev => [...prev, { id: crypto.randomUUID(), name: requestData.title, requestData }])
        setActiveTab(tabs.length)
        setImportDialog(null)
    }

    /** A curl command pasted into a URL field: import it, or show why it can't be. */
    const handlePastedCurl = (command: string) => {
        const result = parseCurl(command)
        if (result.ok) {
            openImportedRequest(result.request)
        } else {
            setImportDialog({ key: crypto.randomUUID(), command, error: result.error })
        }
    }

    // Expose openRequest method to parent
    useImperativeHandle(ref, () => ({
        openRequest
    }))

    const handleCloseTab = (index: number, event: React.MouseEvent) => {
        event.stopPropagation()

        if (tabs.length === 1) return // Don't close the last tab

        const newTabs = tabs.filter((_, i) => i !== index)
        setTabs(newTabs)

        // Adjust active tab if needed
        if (activeTab >= newTabs.length) {
            setActiveTab(newTabs.length - 1)
        } else if (activeTab > index) {
            setActiveTab(activeTab - 1)
        }
    }

    const handleNameChange = (index: number, newName: string) => {
        const newTabs = tabs.map((tab, i) =>
            i === index ? { ...tab, name: newName } : tab
        )
        setTabs(newTabs)
    }

    return (
        // minWidth 0: let the panel shrink to the window instead of growing with long content
        <Box sx={{ flex: 1, minWidth: 0, mt: 2, ml: 2 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ml: -2, pl: 2 }}>
                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    variant="scrollable"
                    scrollButtons="auto"
                    aria-label="Open requests"
                    sx={{
                        flexGrow: 1,
                        '& .MuiTab-root': {
                            border: 1,
                            borderColor: 'divider',
                            borderBottom: 'none',
                            borderRadius: '4px 4px 0 0',
                            marginRight: '4px',
                            maxWidth: 200,
                            minWidth: 100,
                            minHeight: TAB_HEIGHT,
                            paddingY: 0.5,
                            '&.Mui-selected': {
                                backgroundColor: 'background.paper',
                            },
                        },
                    }}
                >
                    {tabs.map((tab, index) => (
                        <Tab
                            key={tab.id}
                            label={
                                <Box sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    width: '100%',
                                    maxWidth: '100%',
                                }}>
                                    <Box
                                        component="span"
                                        sx={{
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            flex: 1,
                                        }}
                                        title={tab.name}
                                    >
                                        {tab.name}
                                    </Box>
                                    {tabs.length > 1 && (
                                        <Box
                                            component="span"
                                            aria-label={`Close ${tab.name}`}
                                            onClick={(e) => handleCloseTab(index, e)}
                                            sx={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                padding: 0,
                                                cursor: 'pointer',
                                                borderRadius: '4px',
                                                flexShrink: 0,
                                                '&:hover': {
                                                    backgroundColor: 'action.hover',
                                                }
                                            }}
                                        >
                                            <CloseIcon fontSize="small" />
                                        </Box>
                                    )}
                                </Box>
                            }
                        />
                    ))}
                    <Tab
                        icon={<AddIcon fontSize="small" />}
                        aria-label="New request tab"
                        onClick={handleAddTab}
                        sx={{
                            minWidth: 48,
                            minHeight: TAB_HEIGHT,
                        }}
                    />
                </Tabs>
                <Button
                    variant="outlined"
                    onClick={() => setImportDialog({ key: crypto.randomUUID() })}
                    sx={{ mr: 1, flexShrink: 0 }}
                >
                    Import
                </Button>
                <Button
                    variant="outlined"
                    onClick={() => setVariablesDialogOpen(true)}
                    sx={{ mr: 1, flexShrink: 0 }}
                >
                    Variables
                </Button>
                <EnvironmentSelector />
            </Box>

            {tabs.map((tab, index) => (
                <Box
                    key={tab.id}
                    role="tabpanel"
                    hidden={activeTab !== index}
                    sx={{ display: activeTab === index ? 'block' : 'none' }}
                >
                    <RequestPanel
                        name={tab.name}
                        onNameChange={(newName) => handleNameChange(index, newName)}
                        initialRequestData={tab.requestData}
                        onImportCurl={handlePastedCurl}
                    />
                </Box>
            ))}

            {importDialog && (
                <ImportCurlDialog
                    key={importDialog.key}
                    open
                    initialCommand={importDialog.command}
                    initialError={importDialog.error}
                    onClose={() => setImportDialog(null)}
                    onImport={openImportedRequest}
                />
            )}

            <VariablesDialog
                open={variablesDialogOpen}
                onClose={() => setVariablesDialogOpen(false)}
            />
        </Box>
    )
})

RequestTabsManager.displayName = 'RequestTabsManager'

export default RequestTabsManager
