# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an API testing tool built with React 19, TypeScript, Vite, and Material-UI (MUI). The project is currently in early development stage with a basic Vite + React template structure.

## Technology Stack

- **Build Tool**: Vite 7.x (with Fast Refresh using Babel via @vitejs/plugin-react)
- **Framework**: React 19.1.1 with TypeScript 5.8.x
- **UI Library**: Material-UI v7 (@mui/material, @emotion)
- **Linting**: ESLint 9.x with TypeScript ESLint, React Hooks, and React Refresh plugins

## Common Commands

```bash
# Development server with HMR
npm run dev

# Type-check and build for production
npm run build

# Run ESLint
npm run lint

# Preview production build
npm run preview
```

## Project Structure

- `src/main.tsx` - Application entry point, renders App component in StrictMode
- `src/App.tsx` - Main application component
- `vite.config.ts` - Vite configuration with React plugin
- `eslint.config.js` - ESLint configuration (uses new flat config format)
- `tsconfig.json` - TypeScript project references to app and node configs
- `tsconfig.app.json` - TypeScript configuration for application code
- `tsconfig.node.json` - TypeScript configuration for Vite config files

## TypeScript Configuration

The project uses TypeScript project references with separate configs:
- App code uses `tsconfig.app.json`
- Build tooling (Vite config) uses `tsconfig.node.json`
- Root `tsconfig.json` references both

## ESLint Configuration

Uses ESLint 9.x flat config format with:
- Base JavaScript recommended rules
- TypeScript ESLint recommended rules
- React Hooks recommended-latest rules
- React Refresh Vite-specific rules
- Browser globals, ECMAScript 2020
- Ignores `dist/` directory
