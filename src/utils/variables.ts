/**
 * Environment variables: `{{name}}` placeholders (spaces inside the braces are allowed,
 * `{{ name }}`) replaced by the selected environment's values when a request is sent.
 * Substitution is a single pass: a value that itself contains `{{…}}` isn't expanded again.
 */
const VARIABLE = /\{\{\s*([^{}\s]+)\s*\}\}/g

export interface Substitution {
    /** The text with every known variable replaced */
    value: string
    /** Names of the variables used in the text that have no value, in order of appearance */
    missing: string[]
}

/** Names of the variables used in `text`, without duplicates, in order of appearance. */
export const findVariables = (text: string): string[] =>
    [...new Set(Array.from(text.matchAll(VARIABLE), match => match[1]))]

export const hasVariables = (text: string): boolean => findVariables(text).length > 0

/** Replaces `{{name}}` with `variables[name]`; unknown names are left as written and reported. */
export const substituteVariables = (text: string, variables: Record<string, string> = {}): Substitution => {
    const missing = new Set<string>()
    const value = text.replace(VARIABLE, (placeholder, name: string) => {
        if (Object.prototype.hasOwnProperty.call(variables, name)) return variables[name]
        missing.add(name)
        return placeholder
    })
    return { value, missing: [...missing] }
}
