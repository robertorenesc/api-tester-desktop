import { useState, useEffect } from 'react'
import { Box, RadioGroup, FormControlLabel, Radio, Button } from '@mui/material'
import CodeMirror from '@uiw/react-codemirror'
import { json } from '@codemirror/lang-json'
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft'
import ParameterTable, { type Parameter } from './ParameterTable'

type BodyType = 'none' | 'form-urlencoded' | 'json'

interface RequestBodyProps {
    body: string
    onChange: (body: string) => void
}

const RequestBody = ({ body, onChange }: RequestBodyProps) => {
    const [bodyType, setBodyType] = useState<BodyType>('none')
    const [jsonContent, setJsonContent] = useState('')
    const [formData, setFormData] = useState<Parameter[]>([
        { id: crypto.randomUUID(), key: '', value: '' }
    ])

    // Initialize body type and content from prop
    useEffect(() => {
        if (body) {
            // Try to parse as JSON
            try {
                JSON.parse(body)
                setBodyType('json')
                setJsonContent(body)
            } catch {
                // Not JSON, assume it's empty or form data
                setBodyType('none')
            }
        }
        // Only initialise from the prop on mount; later edits flow outward via onChange
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const handleBodyTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newType = event.target.value as BodyType
        setBodyType(newType)
        if (newType === 'none') {
            onChange('')
        }
    }

    const handleJsonChange = (value: string) => {
        setJsonContent(value)
        onChange(value)
    }

    const handleFormatJson = () => {
        try {
            const parsed = JSON.parse(jsonContent)
            const formatted = JSON.stringify(parsed, null, 2)
            setJsonContent(formatted)
        } catch {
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
