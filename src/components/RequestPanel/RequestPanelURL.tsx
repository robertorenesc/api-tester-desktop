import { useState, useEffect } from 'react'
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
    /** Receives a pasted curl command instead of it being typed into the URL */
    onPasteCurl?: (command: string) => void
}

const RequestPanelURL = ({ method, url, onMethodChange, onUrlChange, onSend, isLoading, onPasteCurl }: RequestPanelURLProps) => {
    const [urlError, setUrlError] = useState('')

    const handleMethodChange = (event: SelectChangeEvent<HttpMethod>) => {
        onMethodChange(event.target.value as HttpMethod)
    }

    const validateUrl = (value: string) => {
        if (!value) {
            setUrlError('')
            return true
        }

        try {
            const urlObj = new URL(value)
            if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
                setUrlError('URL must use HTTP or HTTPS protocol')
                return false
            } else {
                setUrlError('')
                return true
            }
        } catch {
            setUrlError('Invalid URL format')
            return false
        }
    }

    useEffect(() => {
        validateUrl(url)
    }, [url])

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
        if (validateUrl(url) && url) {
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
                helperText={urlError}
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
