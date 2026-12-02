import { Alert, AlertTitle, Box, Typography } from '@mui/material'
import { useAppData } from '../../contexts/AppDataContext'

/**
 * Tells the user that their data file existed but couldn't be loaded, and where it is now.
 * Without this the app would silently start with an empty workspace.
 */
const DataLoadAlert = () => {
    const { loadIssue, dismissLoadIssue } = useAppData()
    if (!loadIssue) return null

    return (
        <Alert
            severity={loadIssue.writesBlocked ? 'error' : 'warning'}
            onClose={dismissLoadIssue}
            sx={{ borderRadius: 0 }}
        >
            <AlertTitle>Your saved data couldn't be loaded</AlertTitle>
            <Typography variant="body2">{loadIssue.message}.</Typography>
            {loadIssue.backupPath ? (
                <Typography variant="body2">
                    The file was moved to <Box component="code" sx={{ fontFamily: 'monospace' }}>{loadIssue.backupPath}</Box>{' '}
                    and API Tester started with an empty workspace. Your original data is still in that file.
                </Typography>
            ) : (
                <Typography variant="body2">
                    The file was left untouched and <strong>changes won't be saved</strong> until you fix it and restart API Tester.
                </Typography>
            )}
        </Alert>
    )
}

export default DataLoadAlert
