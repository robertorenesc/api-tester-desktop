# Architecture Decision Records

An ADR captures one significant decision: the context, the choice, and its consequences. Use the template in [0000-template.md](0000-template.md).

**Rules**
- Number sequentially; never reuse a number.
- Once **Accepted**, an ADR is immutable. To change course, write a new ADR and set the old one to *Superseded by ADR-NNNN*.
- Write one when a decision is hard to reverse, affects several modules, or will make a future reader ask "why is it like this?"

| ADR | Title | Status |
|---|---|---|
| [0001](0001-electron-react-typescript-stack.md) | Electron + React + TypeScript + Vite as the application stack | Accepted |
| [0002](0002-single-json-file-storage.md) | Persist all user data in a single JSON file in the home directory | Accepted |
| [0003](0003-send-requests-from-renderer.md) | Send HTTP requests from the renderer with `fetch` | Accepted (revisit) |
| [0004](0004-adopt-typescript-rewrite.md) | Adopt the TypeScript rewrite as the mainline | Accepted |
| [0005](0005-playwright-electron-e2e.md) | Playwright Electron E2E tests as the functional test layer and screenshot source | Accepted |
| [0006](0006-hand-written-curl-parser.md) | Hand-written, strict cURL parser for request import | Accepted |
