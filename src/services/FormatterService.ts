/**
 * Service for formatting different content types
 * Provides consistent formatting across the application
 */

export type ContentType = 'json' | 'html' | 'xml' | 'text'

export class FormatterService {
    /**
     * Format JSON string with proper indentation
     * @param jsonString - Raw JSON string
     * @returns Formatted JSON string or original if parsing fails
     */
    static formatJSON(jsonString: string): string {
        try {
            const parsed = JSON.parse(jsonString)
            return JSON.stringify(parsed, null, 2)
        } catch {
            return jsonString
        }
    }

    /**
     * Format HTML string with proper indentation
     * @param htmlString - Raw HTML string
     * @returns Formatted HTML string
     */
    static formatHTML(htmlString: string): string {
        try {
            let formatted = htmlString
            let indent = 0
            const indentSize = 2

            // Remove extra whitespace between tags
            formatted = formatted.replace(/>\s*</g, '><')

            const lines: string[] = []
            let current = ''

            for (let i = 0; i < formatted.length; i++) {
                const char = formatted[i]

                if (char === '<') {
                    // Save any text content before tag
                    if (current.trim()) {
                        lines.push(' '.repeat(indent * indentSize) + current.trim())
                        current = ''
                    }
                    current += char
                } else if (char === '>') {
                    current += char

                    const isClosingTag = current.includes('</')
                    const isSelfClosing = current.includes('/>')
                    const isOpeningTag = !isClosingTag && !isSelfClosing

                    if (isClosingTag) {
                        indent = Math.max(0, indent - 1)
                        lines.push(' '.repeat(indent * indentSize) + current)
                    } else if (isSelfClosing) {
                        lines.push(' '.repeat(indent * indentSize) + current)
                    } else if (isOpeningTag) {
                        lines.push(' '.repeat(indent * indentSize) + current)
                        indent++
                    }

                    current = ''
                } else {
                    current += char
                }
            }

            // Add any remaining content
            if (current.trim()) {
                lines.push(' '.repeat(indent * indentSize) + current.trim())
            }

            return lines.join('\n')
        } catch {
            return htmlString
        }
    }

    /**
     * Format XML string with proper indentation
     * @param xmlString - Raw XML string
     * @returns Formatted XML string
     */
    static formatXML(xmlString: string): string {
        try {
            let formatted = xmlString
            let indent = 0
            const indentSize = 2

            // Remove extra whitespace between tags
            formatted = formatted.replace(/>\s*</g, '><')

            const lines: string[] = []
            let current = ''

            for (let i = 0; i < formatted.length; i++) {
                const char = formatted[i]

                if (char === '<') {
                    // Save any text content before tag
                    if (current.trim()) {
                        lines.push(' '.repeat(indent * indentSize) + current.trim())
                        current = ''
                    }
                    current += char
                } else if (char === '>') {
                    current += char

                    const isClosingTag = current.includes('</')
                    const isSelfClosing = current.includes('/>')
                    const isDeclaration = current.includes('<?')
                    const isComment = current.includes('<!')
                    const isOpeningTag = !isClosingTag && !isSelfClosing && !isDeclaration && !isComment

                    if (isClosingTag) {
                        indent = Math.max(0, indent - 1)
                        lines.push(' '.repeat(indent * indentSize) + current)
                    } else if (isSelfClosing || isDeclaration || isComment) {
                        lines.push(' '.repeat(indent * indentSize) + current)
                    } else if (isOpeningTag) {
                        lines.push(' '.repeat(indent * indentSize) + current)
                        indent++
                    }

                    current = ''
                } else {
                    current += char
                }
            }

            // Add any remaining content
            if (current.trim()) {
                lines.push(' '.repeat(indent * indentSize) + current.trim())
            }

            return lines.join('\n')
        } catch {
            return xmlString
        }
    }

    /**
     * Format content based on content type
     * @param content - Raw content string
     * @param type - Content type
     * @returns Formatted content string
     */
    static format(content: string, type: ContentType): string {
        switch (type) {
            case 'json':
                return this.formatJSON(content)
            case 'html':
                return this.formatHTML(content)
            case 'xml':
                return this.formatXML(content)
            case 'text':
            default:
                return content
        }
    }

    /**
     * Detect content type from content-type header
     * @param contentTypeHeader - Content-Type header value
     * @returns Detected content type
     */
    static detectContentType(contentTypeHeader: string): ContentType {
        const normalized = contentTypeHeader.toLowerCase()

        if (normalized.includes('application/json')) {
            return 'json'
        } else if (normalized.includes('text/html') || normalized.includes('application/xhtml')) {
            return 'html'
        } else if (normalized.includes('text/xml') || normalized.includes('application/xml')) {
            return 'xml'
        }

        return 'text'
    }
}
