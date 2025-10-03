# API Tester

A modern API testing tool built with React 19, TypeScript, and Material-UI. Available as both a web application and desktop app (Electron) for macOS, Windows, and Linux.

## Features

- **Request Management**: Organize API requests in collections
- **Multi-tab Interface**: Work with multiple requests simultaneously via RequestTabsManager
- **Request Panel**: Configure HTTP requests with headers, body, and parameters
- **Variables & Environments**: Manage environment-specific variables for your API requests
- **Code Editor**: JSON editing with syntax highlighting using CodeMirror

## Technology Stack

- **Frontend**: React 19.1.1 with TypeScript 5.8.x
- **Desktop**: Electron 38.x with ES modules support
- **Build Tool**: Vite 7.x with Fast Refresh
- **UI Framework**: Material-UI v7 (@mui/material, @emotion)
- **Code Editor**: CodeMirror (@uiw/react-codemirror)
- **Linting**: ESLint 9.x with TypeScript ESLint and React plugins

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

```bash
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

### Building Desktop Applications

Before building, make sure to add app icons to the `build/` folder. See [build/README.md](build/README.md) for details.

#### macOS
```bash
# Build for Apple Silicon (M1/M2/M3)
npm run electron:build:mac

# Build Universal binary (Intel + Apple Silicon)
npm run electron:build:mac-universal
```

#### Windows
```bash
# Build for Windows (x64)
npm run electron:build:win
```

#### All Platforms
```bash
# Build for macOS, Windows, and Linux
npm run electron:build:all
```

**Note**: Building for Windows on macOS requires Wine. Building for macOS on Windows/Linux is not supported.

Built applications will be in the `release/` folder.

## Project Structure

```
api-tester/
├── src/
│   ├── components/
│   │   ├── CollectionsPanel/    # Collections sidebar
│   │   ├── RequestPanel/         # Request configuration UI
│   │   ├── VariablesDialog/      # Environment variables dialog
│   │   ├── Header.tsx            # App header
│   │   ├── MainMenu.tsx          # Main navigation menu
│   │   └── RequestTabsManager.tsx # Tab management for requests
│   ├── services/                 # API and business logic
│   ├── App.tsx                   # Main application component
│   ├── main.tsx                  # Application entry point
│   └── theme.ts                  # MUI theme configuration
├── public/                       # Static assets
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript configuration
└── package.json                 # Project dependencies
```

## TypeScript Configuration

The project uses TypeScript project references with separate configurations:
- `tsconfig.app.json` - Application code configuration
- `tsconfig.node.json` - Build tooling (Vite) configuration
- `tsconfig.json` - Root configuration that references both

## ESLint Configuration

Uses ESLint 9.x flat config format with:
- TypeScript ESLint recommended rules
- React Hooks recommended-latest rules
- React Refresh Vite-specific rules
- ECMAScript 2020 with browser globals

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is private and not licensed for public use.

## Development Status

This project is in active development. Features are being added regularly based on the roadmap in [Requirements.md](Requirements.md).
