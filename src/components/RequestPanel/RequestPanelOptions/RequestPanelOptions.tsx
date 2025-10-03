import { useState } from 'react'
import { Box, Tabs, Tab } from '@mui/material'
import RequestHeaders from './RequestHeaders'
import RequestParameters from './RequestParameters'
import RequestBody from './RequestBody'
import type { Parameter } from './ParameterTable'

interface TabPanelProps {
    children?: React.ReactNode
    index: number
    value: number
}

const TabPanel = ({ children, value, index }: TabPanelProps) => {
    return (
        <div role="tabpanel" hidden={value !== index}>
            {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
        </div>
    )
}

interface RequestPanelOptionsProps {
    queryParams: Parameter[]
    pathParams: Parameter[]
    onQueryParamsChange: (params: Parameter[]) => void
    onPathParamsChange: (params: Parameter[]) => void
}

const RequestPanelOptions = ({ queryParams, pathParams, onQueryParamsChange, onPathParamsChange }: RequestPanelOptionsProps) => {
    const [tabValue, setTabValue] = useState(0)

    const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue)
    }

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={tabValue} onChange={handleTabChange}>
                    <Tab label="Headers" />
                    <Tab label="Parameters" />
                    <Tab label="Body" />
                </Tabs>
            </Box>
            <TabPanel value={tabValue} index={0}>
                <RequestHeaders />
            </TabPanel>
            <TabPanel value={tabValue} index={1}>
                <RequestParameters
                    queryParams={queryParams}
                    pathParams={pathParams}
                    onQueryParamsChange={onQueryParamsChange}
                    onPathParamsChange={onPathParamsChange}
                />
            </TabPanel>
            <TabPanel value={tabValue} index={2}>
                <RequestBody />
            </TabPanel>
        </Box>
    )
}

export default RequestPanelOptions
