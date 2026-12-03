import { FormControl, MenuItem, Select, type SelectChangeEvent } from '@mui/material'
import { useAppData } from '../contexts/AppDataContext'

const NONE = ''

/** Chooses the environment whose `{{variables}}` are applied to requests. */
const EnvironmentSelector = () => {
    const { environments, activeEnvironment, setActiveEnvironment } = useAppData()

    const handleChange = (event: SelectChangeEvent) => {
        setActiveEnvironment(event.target.value === NONE ? undefined : event.target.value)
    }

    return (
        <FormControl size="small" sx={{ mr: 1, minWidth: 170, maxWidth: 240, flexShrink: 0 }}>
            <Select
                value={activeEnvironment?.name ?? NONE}
                onChange={handleChange}
                displayEmpty
                inputProps={{ 'aria-label': 'Environment' }}
                sx={{ fontSize: '0.875rem', '& .MuiSelect-select': { py: '6px' } }}
            >
                <MenuItem value={NONE}>
                    <em>No environment</em>
                </MenuItem>
                {environments.map(environment => (
                    <MenuItem key={environment.name} value={environment.name}>
                        {environment.name}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    )
}

export default EnvironmentSelector
