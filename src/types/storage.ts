/** How the request body is edited and sent. `text` = raw text sent as-is. */
export type BodyType = 'none' | 'json' | 'form-urlencoded' | 'text'

export interface RequestData {
    title: string
    method: string
    url: string
    headers: Record<string, string>
    parameters: Record<string, string>  // Query parameters
    pathParameters?: Record<string, string>  // Path parameters (optional for backward compatibility)
    body: string
    bodyType?: BodyType  // Optional for backward compatibility; inferred from `body` when missing
}

export interface Collection {
    name: string
    requests: RequestData[]
}

export interface Environment {
    name: string
    variables: Record<string, string>
}

export interface AppData {
    collections: Collection[]
    environments: Environment[]
    /** Name of the environment whose variables are applied to requests; none when missing */
    activeEnvironment?: string
}

export const defaultAppData: AppData = {
    collections: [],
    environments: []
}
