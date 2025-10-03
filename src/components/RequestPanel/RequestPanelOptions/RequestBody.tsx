import { useState } from 'react'
import { Box, RadioGroup, FormControlLabel, Radio, Button } from '@mui/material'
import CodeMirror from '@uiw/react-codemirror'
import { json } from '@codemirror/lang-json'
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft'
import ParameterTable, { type Parameter } from './ParameterTable'

type BodyType = 'none' | 'form-urlencoded' | 'json'

const RequestBody = () => {
    const [bodyType, setBodyType] = useState<BodyType>('none')
    const [jsonContent, setJsonContent] = useState('')
    const [formData, setFormData] = useState<Parameter[]>([
        { id: crypto.randomUUID(), key: '', value: '' }
    ])

    const handleBodyTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setBodyType(event.target.value as BodyType)
    }

    const handleJsonChange = (value: string) => {
        setJsonContent(value)
    }

    const handleFormatJson = () => {
        try {
            const parsed = JSON.parse(jsonContent)
            const formatted = JSON.stringify(parsed, null, 2)
            setJsonContent(formatted)
        } catch (error) {
            // Invalid JSON, do nothing
        }
    }

    return (
        <Box>
            <RadioGroup
                row
                value={bodyType}
                onChange={handleBodyTypeChange}
                sx={{ mb: 3 }}
            >
                <FormControlLabel value="none" control={<Radio />} label="None" />
                <FormControlLabel value="form-urlencoded" control={<Radio />} label="x-www-form-urlencoded" />
                <FormControlLabel value="json" control={<Radio />} label="JSON" />
            </RadioGroup>

            {bodyType === 'form-urlencoded' && (
                <ParameterTable title="Form Data" parameters={formData} onChange={setFormData} />
            )}

            {bodyType === 'json' && (
                <Box>
                    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
                        <CodeMirror
                            value={jsonContent}
                            height="400px"
                            extensions={[json()]}
                            onChange={handleJsonChange}
                            placeholder='{\n  "key": "value"\n}'
                            style={{
                                fontSize: '11.27px', // 9.8 * 1.15 = 11.27
                                fontFamily: 'monospace',
                            }}
                        />
                    </Box>
                    <Box sx={{ mt: 1, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<FormatAlignLeftIcon />}
                            onClick={handleFormatJson}
                        >
                            Format
                        </Button>
                    </Box>
                </Box>
            )}
        </Box>
    )
}

export default RequestBody
