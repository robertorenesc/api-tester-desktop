# ADR-0001: Electron + React + TypeScript + Vite as the application stack

- **Status:** Accepted
- **Date:** 2025-10-03 (recorded retrospectively 2026-12-02)

## Context

The product is a cross-platform desktop HTTP client. It needs local file persistence, a rich editor for request and response bodies, and a single codebase for macOS, Windows and Linux. The team's expertise is in web front-end development.

## Decision

- **Electron** for the desktop shell.
- **React** with **MUI** for the UI, and **CodeMirror 6** for code editing.
- **TypeScript** in strict mode for all code.
- **Vite** with `vite-plugin-electron` to build the renderer, main and preload from one config, with HMR in development.
- **electron-builder** for installers.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| Tauri (Rust + webview) | Much smaller binaries, lower memory | Rust skills needed; webview differences across OSes |
| Native per OS | Best performance and OS integration | Three codebases |
| Web app only | No install | Browser CORS makes calling arbitrary APIs impractical; no file system |

## Consequences

- Large bundle (Chromium ships with the app); memory use is typical of Electron apps.
- Electron's security model must be maintained deliberately (see [IPC and security](../ipc-and-security.md)).
- Electron releases a major version roughly every 8 weeks, so dependency upgrades must be routine.
