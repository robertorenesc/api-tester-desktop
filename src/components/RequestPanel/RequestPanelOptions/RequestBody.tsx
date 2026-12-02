import { useRef, useState } from 'react'
import { Box, RadioGroup, FormControlLabel, Radio, Button } from '@mui/material'
import CodeMirror from '@uiw/react-codemirror'
import { json } from '@codemirror/lang-json'
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft'
import ParameterTable, { type Parameter } from './ParameterTable'
import type { BodyType } from '../../../types/storage'
import { parseFormBody, serializeFormBody } from '../../../utils/body'

interface RequestBodyProps {
    body: string
    bodyType: BodyType
    onChange: (body: string) => void
    onBodyTypeChange: (bodyType: BodyType) => void
}

const toRows = (body: string): Parameter[] => [
    ...parseFormBody(body).map(([key, value]) => ({ id: crypto.randomUUID(), key, value })),
    { id: crypto.randomUUID(), key: '', value: '' },
]

const editorStyle = {
    fontSize: '11.27px', // 9.8 * 1.15 = 11.27
    fontFamily: 'monospace',
}

/**
 * Body editor. `body` and `bodyType` are owned by RequestPanel, so what is shown here is
 * exactly what is sent and saved (form rows are serialised to `a=1&b=2` on every edit).
 */
const RequestBody = ({ body, bodyType, onChange, onBodyTypeChange }: RequestBodyProps) => {
    const [formRows, setFormRows] = useState<Parameter[]>(() =>
        toRows(bodyType === 'form-urlencoded' ? body : '')
    )
    // Last content per type, so switching type and back doesn't lose what was typed
    const drafts = useRef<Partial<Record<BodyType, string>>>({ [bodyType]: body })

    const handleBodyTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newType = event.target.value as BodyType
        drafts.current[bodyType] = body
        let next = drafts.current[newType] ?? ''
        // JSON and text are both free text: carry the content across
        if (!next && (newType === 'json' || newType === 'text') && (bodyType === 'json' || bodyType === 'text')) {
            next = body
        }
        if (newType === 'form-urlencoded') setFormRows(toRows(next))
        onBodyTypeChange(newType)
        onChange(newType === 'none' ? '' : next)
    }

    const handleFormChange = (rows: Parameter[]) => {
        setFormRows(rows)
        onChange(serializeFormBody(rows.map(row => [row.key, row.value])))
    }

    const handleFormatJson = () => {
        try {
            onChange(JSON.stringify(JSON.parse(body), null, 2))
        } catch {
            // Invalid JSON: leave it as typed
        }
    }

    return (
        <Box>
            <RadioGroup
                row
                value={bodyType}
                onChange={handleBodyTypeChange}
                sx={{ mb: 3 }}
                aria-label="Body type"
            >
                <FormControlLabel value="none" control={<Radio />} label="None" />
                <FormControlLabel value="form-urlencoded" control={<Radio />} label="x-www-form-urlencoded" />
                <FormControlLabel value="json" control={<Radio />} label="JSON" />
                <FormControlLabel value="text" control={<Radio />} label="Text" />
            </RadioGroup>

            {bodyType === 'form-urlencoded' && (
                <ParameterTable title="Form Data" parameters={formRows} onChange={handleFormChange} />
            )}

            {bodyType === 'json' && (
                <Box>
                    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
                        <CodeMirror
                            value={body}
                            height="400px"
                            extensions={[json()]}
                            onChange={onChange}
                            placeholder='{\n  "key": "value"\n}'
                            style={editorStyle}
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

            {bodyType === 'text' && (
                <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <CodeMirror
                        value={body}
                        height="400px"
                        onChange={onChange}
                        placeholder="Raw request body, sent as-is"
                        style={editorStyle}
                    />
                </Box>
            )}
        </Box>
    )
}

export default RequestBody
