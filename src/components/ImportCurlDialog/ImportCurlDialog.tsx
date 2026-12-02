import { useState } from 'react'
import { Alert, AlertTitle, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material'
import { parseCurl } from '../../services/CurlParser'
import type { RequestData } from '../../types/storage'

interface ImportCurlDialogProps {
    open: boolean
    /** Command to start with (e.g. pasted into the URL field) */
    initialCommand?: string
    /** Error for initialCommand, already computed by the caller */
    initialError?: string
    onClose: () => void
    onImport: (request: RequestData) => void
}

const PLACEHOLDER = `curl -X POST 'https://api.example.com/users' \\
  -H 'Content-Type: application/json' \\
  -d '{"name": "Ada"}'`

/**
 * Paste a curl command and open it as a new request. Invalid commands aren't imported:
 * the reason is shown and the text is kept so it can be fixed.
 * Mount with a new `key` for each opening so state starts from the props.
 */
const ImportCurlDialog = ({ open, initialCommand = '', initialError, onClose, onImport }: ImportCurlDialogProps) => {
    const [command, setCommand] = useState(initialCommand)
    const [error, setError] = useState<string | undefined>(initialError)

    const handleImport = () => {
        const result = parseCurl(command)
        if (!result.ok) {
            setError(result.error)
            return
        }
        onImport(result.request)
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth aria-labelledby="import-curl-title">
            <DialogTitle id="import-curl-title">Import cURL</DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Paste a curl command, for example from your terminal or from your browser's
                    developer tools (<em>Copy as cURL</em>). It opens in a new tab.
                </Typography>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        <AlertTitle>This isn't a valid cURL command</AlertTitle>
                        {error}
                    </Alert>
                )}
                <TextField
                    autoFocus
                    fullWidth
                    multiline
                    minRows={8}
                    maxRows={20}
                    placeholder={PLACEHOLDER}
                    value={command}
                    onChange={(e) => {
                        setCommand(e.target.value)
                        setError(undefined)
                    }}
                    slotProps={{
                        htmlInput: { 'aria-label': 'cURL command', spellCheck: false },
                        input: { style: { fontFamily: 'monospace', fontSize: '0.75rem' } },
                    }}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={handleImport} disabled={!command.trim()}>
                    Import
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default ImportCurlDialog
