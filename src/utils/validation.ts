/**
 * Validation utilities for user input
 * Provides consistent validation across the application
 */

export interface ValidationResult {
    valid: boolean
    error?: string
}

export class ValidationService {
    /**
     * Validate collection name
     * Rules:
     * - Cannot be empty
     * - Max 50 characters
     * - Only alphanumeric, spaces, hyphens, and underscores
     */
    static validateCollectionName(name: string): ValidationResult {
        const trimmed = name.trim()

        if (trimmed.length === 0) {
            return { valid: false, error: 'Name cannot be empty' }
        }

        if (trimmed.length > 50) {
            return { valid: false, error: 'Name must be 50 characters or less' }
        }

        if (!/^[a-zA-Z0-9\s\-_]+$/.test(trimmed)) {
            return {
                valid: false,
                error: 'Name can only contain letters, numbers, spaces, hyphens, and underscores'
            }
        }

        return { valid: true }
    }

    /**
     * Validate request name
     * Same rules as collection name
     */
    static validateRequestName(name: string): ValidationResult {
        return this.validateCollectionName(name)
    }

    /**
     * Validate URL
     * Rules:
     * - Must be valid HTTP/HTTPS URL
     * - Cannot be empty
     */
    static validateUrl(url: string): ValidationResult {
        const trimmed = url.trim()

        if (trimmed.length === 0) {
            return { valid: false, error: 'URL cannot be empty' }
        }

        try {
            const urlObj = new URL(trimmed)
            if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
                return { valid: false, error: 'URL must use HTTP or HTTPS protocol' }
            }
            return { valid: true }
        } catch {
            return { valid: false, error: 'Invalid URL format' }
        }
    }

    /**
     * Validate header name
     * Rules:
     * - Cannot be empty
     * - Max 100 characters
     * - Must be valid HTTP header name (no spaces, special chars)
     */
    static validateHeaderName(name: string): ValidationResult {
        const trimmed = name.trim()

        if (trimmed.length === 0) {
            return { valid: false, error: 'Header name cannot be empty' }
        }

        if (trimmed.length > 100) {
            return { valid: false, error: 'Header name must be 100 characters or less' }
        }

        // HTTP header names can contain alphanumeric and hyphens
        if (!/^[a-zA-Z0-9-]+$/.test(trimmed)) {
            return {
                valid: false,
                error: 'Header name can only contain letters, numbers, and hyphens'
            }
        }

        return { valid: true }
    }

    /**
     * Validate parameter name (query or path)
     * Rules:
     * - Cannot be empty
     * - Max 100 characters
     * - Alphanumeric, underscores, hyphens
     */
    static validateParameterName(name: string): ValidationResult {
        const trimmed = name.trim()

        if (trimmed.length === 0) {
            return { valid: false, error: 'Parameter name cannot be empty' }
        }

        if (trimmed.length > 100) {
            return { valid: false, error: 'Parameter name must be 100 characters or less' }
        }

        if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
            return {
                valid: false,
                error: 'Parameter name can only contain letters, numbers, underscores, and hyphens'
            }
        }

        return { valid: true }
    }

    /**
     * Validate JSON body
     * Returns true if empty or valid JSON
     */
    static validateJsonBody(body: string): ValidationResult {
        const trimmed = body.trim()

        if (trimmed.length === 0) {
            return { valid: true } // Empty body is valid
        }

        try {
            JSON.parse(trimmed)
            return { valid: true }
        } catch (error) {
            return {
                valid: false,
                error: error instanceof Error ? error.message : 'Invalid JSON format'
            }
        }
    }

    /**
     * Sanitize string input - remove potentially dangerous characters
     */
    static sanitizeString(input: string): string {
        return input
            .trim()
            .replace(/[<>]/g, '') // Remove HTML tags
            // eslint-disable-next-line no-control-regex -- stripping control characters is the intent
            .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    }

    /**
     * Validate environment name
     * Same rules as collection name
     */
    static validateEnvironmentName(name: string): ValidationResult {
        return this.validateCollectionName(name)
    }
}
