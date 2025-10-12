export interface RequestData {
    title: string
    method: string
    url: string
    headers: Record<string, string>
    parameters: Record<string, string>  // Query parameters
    pathParameters?: Record<string, string>  // Path parameters (optional for backward compatibility)
    body: string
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
}

export const defaultAppData: AppData = {
    collections: [],
    environments: []
}
