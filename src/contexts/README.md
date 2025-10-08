# App Data Context Usage

The `AppDataContext` provides global state management for collections and environments with automatic persistence.

## Setup

The provider is already configured in `main.tsx`:

```tsx
<AppDataProvider>
  <App />
</AppDataProvider>
```

## Usage in Components

```tsx
import { useAppData } from '../contexts/AppDataContext'

function MyComponent() {
  const {
    collections,
    environments,
    addCollection,
    updateCollection,
    deleteCollection,
    addEnvironment,
    updateEnvironment,
    deleteEnvironment,
    isLoading,
    saveData
  } = useAppData()

  // Add a new collection
  const handleAddCollection = () => {
    addCollection({
      name: 'My API',
      requests: []
    })
  }

  // Add a new request to a collection
  const handleAddRequest = (collectionIndex: number) => {
    const collection = collections[collectionIndex]
    updateCollection(collectionIndex, {
      ...collection,
      requests: [
        ...collection.requests,
        {
          method: 'GET',
          url: 'https://api.example.com',
          headers: {},
          parameters: {},
          body: ''
        }
      ]
    })
  }

  // Add an environment
  const handleAddEnvironment = () => {
    addEnvironment({
      name: 'Development',
      variables: {
        baseUrl: 'https://dev.api.example.com',
        apiKey: 'dev-key-123'
      }
    })
  }

  if (isLoading) {
    return <div>Loading...</div>
  }

  return (
    <div>
      {/* Your component UI */}
    </div>
  )
}
```

## Data Structure

### Collection
```ts
interface Collection {
  name: string
  requests: RequestData[]
}
```

### RequestData
```ts
interface RequestData {
  method: string
  url: string
  headers: Record<string, string>
  parameters: Record<string, string>
  body: string
}
```

### Environment
```ts
interface Environment {
  name: string
  variables: Record<string, string>
}
```

## Persistence

- Data is **automatically saved** 1 second after any change (debounced)
- In Electron: Saved to `~/.api-tester` file
- In Web: Saved to `localStorage` under key `api-tester-data`
- Data is **automatically loaded** when the app starts

## Manual Save

If you need to force a save immediately:

```tsx
const { saveData } = useAppData()

const handleManualSave = async () => {
  const success = await saveData()
  if (success) {
    console.log('Data saved successfully')
  }
}
```
