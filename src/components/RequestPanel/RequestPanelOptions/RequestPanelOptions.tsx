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
        <div role="tabpanel" hidden={value !== index} style={{ display: value === index ? 'flex' : 'none', flex: 1, overflow: 'hidden' }}>
            {value === index && <Box sx={{ p: 3, width: '100%', height: '100%', overflow: 'auto' }}>{children}</Box>}
        </div>
    )
}

interface RequestPanelOptionsProps {
    headers: Parameter[]
    queryParams: Parameter[]
    pathParams: Parameter[]
    body: string
    onHeadersChange: (params: Parameter[]) => void
    onQueryParamsChange: (params: Parameter[]) => void
    onPathParamsChange: (params: Parameter[]) => void
    onBodyChange: (body: string) => void
}

const RequestPanelOptions = ({
    headers,
    queryParams,
    pathParams,
    body,
    onHeadersChange,
    onQueryParamsChange,
    onPathParamsChange,
    onBodyChange
}: RequestPanelOptionsProps) => {
    const [tabValue, setTabValue] = useState(0)

    const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue)
    }

    return (
        <Box component="section" aria-label="Request options" sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={tabValue} onChange={handleTabChange} aria-label="Request options">
                    <Tab label="Headers" />
                    <Tab label="Parameters" />
                    <Tab label="Body" />
                </Tabs>
            </Box>
            <TabPanel value={tabValue} index={0}>
                <RequestHeaders
                    headers={headers}
                    onChange={onHeadersChange}
                />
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
                <RequestBody
                    body={body}
                    onChange={onBodyChange}
                />
            </TabPanel>
        </Box>
    )
}

export default RequestPanelOptions
