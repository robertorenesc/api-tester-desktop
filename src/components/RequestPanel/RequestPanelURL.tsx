import { Box, TextField, Button, Select, MenuItem, FormControl, InputLabel, CircularProgress } from '@mui/material'
import type { SelectChangeEvent } from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import type { HttpMethod } from '../../types/api'
import { looksLikeCurl } from '../../services/CurlParser'

const HTTP_METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as const

interface RequestPanelURLProps {
    method: HttpMethod
    url: string
    onMethodChange: (method: HttpMethod) => void
    onUrlChange: (url: string) => void
    onSend: () => void
    isLoading: boolean
    /** Why the URL can't be sent (invalid, or an unknown variable); empty when it can */
    urlError: string
    /** The URL with variables filled in, shown under the field when it uses variables */
    resolvedUrl?: string
    /** Receives a pasted curl command instead of it being typed into the URL */
    onPasteCurl?: (command: string) => void
}

const RequestPanelURL = ({ method, url, onMethodChange, onUrlChange, onSend, isLoading, urlError, resolvedUrl, onPasteCurl }: RequestPanelURLProps) => {

    const handleMethodChange = (event: SelectChangeEvent<HttpMethod>) => {
        onMethodChange(event.target.value as HttpMethod)
    }

    const handleUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value
        onUrlChange(value)
    }

    // Like Postman: pasting a curl command imports it (into a new tab) instead of
    // putting the whole command in the URL field
    const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
        const text = event.clipboardData.getData('text/plain')
        if (onPasteCurl && looksLikeCurl(text)) {
            event.preventDefault()
            onPasteCurl(text)
        }
    }

    const handleSend = () => {
        if (!urlError && url) {
            onSend()
        }
    }

    return (
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <FormControl sx={{ minWidth: 120 }} size="small">
                <InputLabel id="http-method-label">Method</InputLabel>
                <Select
                    labelId="http-method-label"
                    id="http-method-select"
                    value={method}
                    label="Method"
                    onChange={handleMethodChange}
                >
                    {HTTP_METHODS.map((httpMethod) => (
                        <MenuItem key={httpMethod} value={httpMethod}>
                            {httpMethod}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            <TextField
                fullWidth
                label="URL"
                placeholder="https://api.example.com/endpoint"
                value={url}
                onChange={handleUrlChange}
                onPaste={handlePaste}
                error={!!urlError}
                helperText={urlError || resolvedUrl}
                slotProps={{ formHelperText: { sx: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } } }}
                size="small"
            />

            <Button
                variant="contained"
                color="primary"
                startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
                onClick={handleSend}
                disabled={isLoading || !!urlError || !url}
                sx={{ minWidth: 100, height: '39.2px' }}
            >
                {isLoading ? 'Sending...' : 'Send'}
            </Button>
        </Box>
    )
}

export default RequestPanelURL
