# API Tester

A modern, desktop-first API testing tool built with React, TypeScript, and Electron. Test REST APIs with a clean, intuitive interface and organize your requests in collections.

## ✨ Features

### 🗂️ Collections & Organization
- **Collections Management**: Organize API requests into collections with a collapsible tree view
- **Create Collections**: Add new collections directly from the sidebar
- **Add Requests**: Create requests within collections with customizable names
- **Duplicate Prevention**: Automatic validation to prevent duplicate collection and request names
- **Delete Confirmation**: Safety dialogs when deleting collections or requests
- **Persistent State**: Tree expansion state is maintained across operations

### 📝 Request Management
- **Multi-tab Interface**: Work with multiple requests simultaneously
- **HTTP Methods Support**: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS
- **Color-coded Methods**: Visual distinction with color-coded HTTP verbs
  - GET: Green
  - POST: Yellow
  - PUT: Blue
  - DELETE: Red
  - Others: Orange
- **Save to Collections**: Save configured requests to collections with duplicate detection and override confirmation
- **Quick Access**: Click any saved request to open it in a new tab

### ⚙️ Request Configuration
- **URL Builder**: Configure request URLs with real-time validation
- **Input Validation**: Comprehensive validation for URLs, collection names, headers, and parameters
- **Headers**: Add custom HTTP headers with key-value pairs
- **Query Parameters**: Manage URL query parameters separately
- **Path Parameters**: Support for parameterized URLs (e.g., `:userId`)
- **Request Body**: JSON body editor with syntax highlighting (CodeMirror)
- **Auto-sync**: Query parameters automatically sync with URL changes
- **Error Handling**: Proper error classification with retry logic (NETWORK_ERROR, TIMEOUT, PARSE_ERROR, etc.)
- **Request Timeout**: 30-second timeout with AbortController support

### 🌍 Environment Variables
- **Multiple Environments**: Create and manage different environments (dev, staging, production)
- **Variable Management**: Define environment-specific variables with key-value pairs
- **Quick Access**: Access variables dialog from the main interface

### 💾 Persistent Storage
- **Auto-save**: All data automatically saved with 1-second debounce
- **Save Queue**: Race condition prevention with serialized writes
- **File-based Storage**: Data stored in `~/.api-tester` in user's home directory
- **Cross-platform**: Works on macOS, Windows, and Linux
- **Fallback Support**: localStorage fallback for web version

### 🎨 User Interface
- **Material-UI Design**: Clean, modern interface using Material-UI v7
- **Dark Mode Support**: Respects system theme preferences
- **Draggable Window**: Custom title bar with draggable header area (macOS)
- **Responsive Layout**: Collapsible sidebar and flexible panels
- **Text Truncation**: Long request names show ellipsis with tooltip
- **Compact Tabs**: Optimized tab height for better space usage
- **Performance Optimized**: React.memo and memoization for efficient re-renders

## 🛠️ Technology Stack

### Frontend
- **React**: 19.1.1 with functional components and hooks
- **TypeScript**: 5.8.x with strict type checking
- **Material-UI**: v7 (@mui/material, @emotion)
- **CodeMirror**: @uiw/react-codemirror for JSON editing

### Desktop
- **Electron**: 38.x with ES modules support
- **IPC Communication**: Secure IPC handlers for file system operations
- **Context Isolation**: Enabled for security
- **Custom Title Bar**: Hidden title bar with custom draggable area

### Build & Development
- **Vite**: 7.x with Fast Refresh/HMR
- **TypeScript ESM**: Full ES modules support
- **Electron Builder**: Multi-platform builds
- **ESLint**: 9.x with TypeScript and React plugins

## 🚀 Getting Started

### Prerequisites

- Node.js v18 or higher
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd api-tester

# Install dependencies
npm install
```

### Development

#### Web Application
```bash
# Start development server with HMR
npm run dev

# Run ESLint
npm run lint

# Type-check and build for production
npm run build

# Preview production build
npm run preview
```

#### Electron Desktop App
```bash
# Run in Electron development mode
npm run electron:dev
```

The app will open with DevTools enabled. Changes to the code will trigger Hot Module Replacement.

### Building Desktop Applications

Before building, ensure you have app icons in the `build/` folder:
- `build/icon.icns` for macOS
- `build/icon.ico` for Windows
- `build/icon.png` for Linux

#### macOS
```bash
# Build for Apple Silicon (M1/M2/M3)
npm run electron:build:mac

# Build Universal binary (Intel + Apple Silicon)
npm run electron:build:mac-universal
```

Outputs: DMG installer and ZIP archive in `release/`

#### Windows
```bash
# Build for Windows (x64 and x86)
npm run electron:build:win
```

Outputs: NSIS installer and portable executable in `release/`

**Note**: Building for Windows on macOS requires Wine.

#### All Platforms
```bash
# Build for macOS, Windows, and Linux
npm run electron:build:all
```

Outputs: Platform-specific packages in `release/`

## 📁 Project Structure

```
api-tester/
├── electron/
│   ├── main.ts                    # Electron main process
│   └── preload.ts                 # Preload script for IPC
├── src/
│   ├── components/
│   │   ├── CollectionsPanel/       # Collections sidebar
│   │   │   ├── CollectionsPanel.tsx    # Main panel component with memoization
│   │   │   ├── CollectionTree.tsx      # Tree structure with React.memo
│   │   │   ├── CollectionFolder.tsx    # Folder/collection items with React.memo
│   │   │   └── CollectionItem.tsx      # Request items with React.memo
│   │   ├── RequestPanel/           # Request configuration
│   │   │   ├── RequestPanel.tsx        # Main request panel
│   │   │   ├── RequestPanelHeader.tsx  # Title and save button
│   │   │   ├── RequestPanelURL.tsx     # Method and URL input
│   │   │   ├── RequestPanelOptions/    # Headers, params, body
│   │   │   ├── RequestPanelResponse/   # Response viewer with formatting
│   │   │   └── hooks/                  # Custom hooks
│   │   │       ├── useRequestState.ts  # State management hook
│   │   │       └── useUrlSync.ts       # URL synchronization hook
│   │   ├── VariablesDialog/        # Environment variables
│   │   │   ├── VariablesDialog.tsx     # Main dialog
│   │   │   ├── VariablesPanel.tsx      # Variables tab
│   │   │   └── EnvironmentsPanel.tsx   # Environments tab
│   │   ├── SaveToCollectionDialog/ # Save request dialog
│   │   ├── common/                 # Common components
│   │   │   └── ErrorBoundary.tsx       # Error boundary component
│   │   ├── Header.tsx              # App header with draggable area
│   │   ├── MainMenu.tsx            # Navigation menu
│   │   └── RequestTabsManager.tsx  # Tab management
│   ├── contexts/
│   │   └── AppDataContext.tsx      # Global state management
│   ├── services/
│   │   ├── ApiService.ts           # HTTP request execution with timeout
│   │   ├── StorageService.ts       # File/localStorage with save queue
│   │   ├── FormatterService.ts     # Content formatting (JSON, HTML, XML)
│   │   └── UrlService.ts           # URL parsing and manipulation
│   ├── hooks/
│   │   └── useRequestExecution.ts  # Request execution with retry logic
│   ├── utils/
│   │   ├── validation.ts           # Input validation service
│   │   └── typeGuards.ts           # TypeScript type guards
│   ├── types/
│   │   ├── api.ts                  # API types and error classes
│   │   └── storage.ts              # Storage TypeScript interfaces
│   ├── App.tsx                     # Main application component
│   ├── main.tsx                    # Application entry point
│   ├── theme.ts                    # MUI theme configuration
│   └── electron.d.ts               # Electron type declarations
├── public/                         # Static assets
├── build/                          # App icons for builds
├── dist/                           # Compiled web app (generated)
├── dist-electron/                  # Compiled Electron (generated)
├── release/                        # Built applications (generated)
├── vite.config.ts                 # Vite configuration
├── tsconfig.json                  # TypeScript root config
├── tsconfig.app.json              # App TypeScript config
├── tsconfig.node.json             # Node/Vite TypeScript config
├── eslint.config.js               # ESLint configuration
└── package.json                   # Dependencies and scripts
```

## 💾 Data Storage

### Storage Location
- **Electron**: `~/.api-tester` in user's home directory
- **Web**: Browser localStorage

### Data Structure
```json
{
  "collections": [
    {
      "name": "My API",
      "requests": [
        {
          "title": "Get Users",
          "method": "GET",
          "url": "https://api.example.com/users",
          "headers": {
            "Authorization": "Bearer token"
          },
          "parameters": {
            "page": "1"
          },
          "body": ""
        }
      ]
    }
  ],
  "environments": [
    {
      "name": "Development",
      "variables": {
        "baseUrl": "https://dev.api.example.com",
        "apiKey": "dev-key"
      }
    }
  ]
}
```

### Auto-save Behavior
- Changes are automatically saved 1 second after the last modification
- No manual save action required
- Data persists across app restarts

## 🎯 Key Features Explained

### Collections Tree
- **Collapsible folders**: Click to expand/collapse collections
- **Add requests**: Click + icon on any collection
- **Delete items**: Click trash icon (with confirmation dialog)
- **Persistent state**: Expanded/collapsed state maintained during operations
- **Color-coded methods**: HTTP verbs displayed with distinct colors

### Request Tabs
- **Multiple tabs**: Work on several requests simultaneously
- **Tab management**: Close individual tabs, add new tabs
- **Duplicate prevention**: Opening the same request switches to existing tab
- **Compact design**: Optimized tab height with text truncation

### Save Functionality
- **Duplicate detection**: Warns if request name exists in collection
- **Override option**: Choose to replace existing request or cancel
- **Collection creation**: Create new collections from save dialog
- **Title validation**: Request title is required field

### Variables & Environments
- **Environment switching**: Select active environment
- **Variable interpolation**: Use variables in requests (planned feature)
- **Multiple environments**: Separate configs for dev, staging, production

## 🔧 Configuration

### TypeScript
The project uses TypeScript project references:
- **tsconfig.app.json**: Application code with strict mode
- **tsconfig.node.json**: Build tooling (Vite)
- **tsconfig.json**: Root configuration

### ESLint
Uses ESLint 9.x flat config with:
- TypeScript ESLint recommended rules
- React Hooks recommended-latest
- React Refresh for Vite HMR
- Browser and ES2020 globals

### Electron
- **ES Modules**: Full ESM support in both main and renderer
- **IPC Security**: Context isolation enabled
- **File Access**: Secure IPC handlers for file operations
- **Custom Title Bar**: macOS traffic light positioning

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is private and not licensed for public use.

## 🏗️ Code Architecture & Best Practices

### Clean Code Principles
- **Single Responsibility**: Each component, service, and utility has a single, well-defined purpose
- **Type Safety**: Strict TypeScript with no `any` types in production code
- **Error Handling**: Centralized error classification with custom `ApiError` class
- **Separation of Concerns**: Clear separation between UI, business logic, and data layers

### Design Patterns
- **Service Layer**: Dedicated services for API calls, storage, formatting, and URL handling
- **Custom Hooks**: Reusable hooks for request execution, state management, and URL synchronization
- **Context Pattern**: Global state management with React Context API
- **Factory Pattern**: ValidationService for centralized input validation

### Performance Optimizations
- **React.memo**: Memoized components prevent unnecessary re-renders
- **useCallback**: Memoized event handlers maintain referential equality
- **useMemo**: Expensive computations cached between renders
- **Save Queue**: Serialized writes prevent file corruption from race conditions

### Security Features
- **Input Validation**: All user inputs validated and sanitized
- **Request Timeout**: 30-second timeout prevents hanging requests
- **URL Validation**: Malformed URLs rejected before execution
- **Context Isolation**: Electron IPC with secure preload script
- **Error Boundaries**: Graceful error handling prevents app crashes

## 🐛 Known Issues

- Variable interpolation in requests not yet implemented
- Path parameters display but are not yet validated
- Large bundle size (1MB) - code splitting recommended

## 🗺️ Roadmap

### High Priority
- [ ] Add loading states with Suspense
- [ ] Improve accessibility (ARIA labels, keyboard navigation)
- [ ] Code splitting for smaller bundle size

### Features
- [ ] Variable interpolation in requests
- [ ] Request history
- [ ] Response formatting and search
- [ ] Import/export collections (Postman format)
- [ ] Authentication helpers (OAuth, API Key)
- [ ] Request chaining and testing
- [ ] WebSocket support
- [ ] GraphQL support

## 💬 Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Version**: 0.0.0
**Built with** ❤️ **using React, TypeScript, and Electron**
