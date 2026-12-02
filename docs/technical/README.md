# Technical Documentation

**Audience:** engineers who build, change, test or release API Tester.
**Owner:** API Tester maintainers. **Status:** current as of 2026-12-02.

If you're new to the codebase, read the pages in this order: [Architecture](architecture.md), then [Development setup](development-setup.md), then [Project structure](project-structure.md), then [Testing](testing.md).

## Contents

| Page | What it covers |
|---|---|
| [Architecture](architecture.md) | System context, process model, component hierarchy, state and data flow |
| [Development setup](development-setup.md) | Prerequisites, first run, npm scripts, day-to-day workflow |
| [Project structure](project-structure.md) | Directory layout and where each kind of code belongs |
| [Data model and persistence](data-model-and-persistence.md) | `AppData` schema, the data file, auto-save, failure modes |
| [IPC and security](ipc-and-security.md) | Preload bridge, IPC contract, the Electron security baseline, hardening backlog |
| [Request pipeline](request-pipeline.md) | How a request is built, sent and rendered; URL and parameter sync; error taxonomy |
| [Testing](testing.md) | Test strategy, the Playwright Electron suite, fixtures, screenshot generation |
| [Build and release](build-and-release.md) | Production build, packaging with electron-builder, signing, versioning |
| [Coding standards](coding-standards.md) | TypeScript and React conventions, linting, Git workflow, PR checklist, definition of done |
| [Troubleshooting](troubleshooting.md) | Common developer problems and their fixes |
| [Known issues and technical debt](known-issues.md) | Verified product gaps (KI-n) and the engineering debt backlog |
| [Architecture Decision Records](adr/README.md) | Why the system is shaped the way it is |

## Technology at a glance

| Concern | Choice | Version |
|---|---|---|
| Desktop shell | Electron | 45.6 |
| UI framework | React | 19.3 |
| Component library | MUI (Material UI) + Emotion | 9.6 |
| Code editor (body, response) | CodeMirror 6 via `@uiw/react-codemirror` | 4.25 |
| Language | TypeScript (strict) | 6.0 |
| Bundler / dev server | Vite + `vite-plugin-electron` | 8.3.8 (pinned) / 1.2 |
| Packaging | electron-builder | 26.18 |
| Linting | ESLint (flat config) + typescript-eslint | 10.16 |
| Unit tests | Vitest | 5.1 |
| End-to-end tests | Playwright (`_electron`) | 1.65 |
| Runtime for tooling | Node.js | ≥ 20.19 or ≥ 22.12 |

> TypeScript is held at 6.0 on purpose: `typescript-eslint` 8.x doesn't yet support TypeScript 7. See [Known issues › Technical debt](known-issues.md#technical-debt).
