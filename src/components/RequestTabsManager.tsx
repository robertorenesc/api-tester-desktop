import { useState } from 'react'
import { Box, Tabs, Tab, IconButton, Button } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import RequestPanel from './RequestPanel/RequestPanel'
import VariablesDialog from './VariablesDialog/VariablesDialog'

interface RequestTab {
    id: string
    name: string
}

const RequestTabsManager = () => {
    const [tabs, setTabs] = useState<RequestTab[]>([
        { id: crypto.randomUUID(), name: 'Request 1' }
    ])
    const [activeTab, setActiveTab] = useState(0)
    const [variablesDialogOpen, setVariablesDialogOpen] = useState(false)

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
        <Box sx={{ width: '100%', mt: 2, ml: 2 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ml: -2, pl: 2 }}>
                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{
                        flexGrow: 1,
                        '& .MuiTab-root': {
                            border: 1,
                            borderColor: 'divider',
                            borderBottom: 'none',
                            borderRadius: '4px 4px 0 0',
                            marginRight: '4px',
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
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <span>{tab.name}</span>
                                    {tabs.length > 1 && (
                                        <IconButton
                                            size="small"
                                            onClick={(e) => handleCloseTab(index, e)}
                                            sx={{
                                                padding: 0,
                                                '&:hover': {
                                                    backgroundColor: 'action.hover',
                                                }
                                            }}
                                        >
                                            <CloseIcon fontSize="small" />
                                        </IconButton>
                                    )}
                                </Box>
                            }
                        />
                    ))}
                    <Tab
                        icon={<AddIcon />}
                        onClick={handleAddTab}
                        sx={{
                            minWidth: 48,
                            minHeight: 48,
                        }}
                    />
                </Tabs>
                <Button
                    variant="outlined"
                    onClick={() => setVariablesDialogOpen(true)}
                    sx={{ mr: 1 }}
                >
                    Variables
                </Button>
            </Box>

            {tabs.map((tab, index) => (
                <Box
                    key={tab.id}
                    role="tabpanel"
                    hidden={activeTab !== index}
                >
                    {activeTab === index && (
                        <RequestPanel
                            name={tab.name}
                            onNameChange={(newName) => handleNameChange(index, newName)}
                        />
                    )}
                </Box>
            ))}

            <VariablesDialog
                open={variablesDialogOpen}
                onClose={() => setVariablesDialogOpen(false)}
            />
        </Box>
    )
}

export default RequestTabsManager
