# Build and release

## Build pipeline

```mermaid
flowchart LR
    ts[tsc -b<br/>type-check] --> vr[vite build<br/>renderer → dist/]
    vr --> ve[vite-plugin-electron<br/>main + preload → dist-electron/]
    ve --> eb[electron-builder<br/>→ release/]
```

`npm run build` runs the first three steps. `npm run electron:build*` adds packaging.

| Output | Contents |
|---|---|
| `dist/index.html`, `dist/assets/*.js` | Renderer bundle (~1.1 MB minified; see TD-8 on code-splitting) |
| `dist-electron/main.js` | Main process (ESM) |
| `dist-electron/preload.mjs` | Preload script |
| `release/` | Installers and archives |

## Packaging targets

Configured in `package.json` under `"build"`:

| Command | Platform | Artifacts |
|---|---|---|
| `npm run electron:build:mac` | macOS arm64 | DMG + ZIP |
| `npm run electron:build:mac-universal` | macOS universal | DMG + ZIP |
| `npm run electron:build:win` | Windows x64 | NSIS installer + portable EXE |
| `npm run electron:build:all` | macOS, Windows, Linux | All of the above + AppImage, deb, rpm |
| `npm run electron:build` | Current OS defaults | — |

Cross-compiling has limits. Build macOS artifacts on macOS. Windows builds from macOS or Linux need Wine; prefer a Windows runner. Linux `rpm` needs `rpmbuild`.

### Prerequisites

- **Icons** in `build/`: `icon.icns` (macOS), `icon.ico` (Windows), `icon.png` (Linux, 512 px or more). They're **not in the repository yet**, so packaging uses the default Electron icon or fails on some targets. See `build/README.md` for how to generate them.
- **macOS signing and notarisation:** the config enables `hardenedRuntime` with `build/entitlements.mac.plist`. Signing needs a *Developer ID Application* certificate in the keychain (or `CSC_LINK`/`CSC_KEY_PASSWORD`). Notarisation needs `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD` and `APPLE_TEAM_ID`. Without them, electron-builder produces an unsigned build that Gatekeeper blocks on other machines.
- **Windows signing:** `verifyUpdateCodeSignature` is `false`. Unsigned installers trigger SmartScreen warnings.

## Versioning

- Follow **Semantic Versioning** in `package.json#version` (currently `0.0.0`, pre-release).
  - MAJOR: incompatible data-file change (see [schema evolution](data-model-and-persistence.md#schema-evolution))
  - MINOR: new user-visible feature
  - PATCH: bug fixes only
- Tag releases `vX.Y.Z` on `main`.
- Keep release notes in the GitHub Release, grouped as **Added / Changed / Fixed / Known issues** and linking to the [Known issues](known-issues.md) page.

## Release checklist

1. `main` is green: `npm run lint && npm run test:e2e`.
2. Screenshots are current: run `npm run test:e2e:docs` if the UI changed, and review the image diff.
3. Bump `package.json#version` and commit `chore(release): vX.Y.Z`.
4. Build on each target OS (or CI matrix) with signing credentials.
5. Smoke-test each installer: install, launch, send a request, save it, restart, confirm it persists.
6. Tag, push the tag, and create the GitHub Release with artifacts and notes.

## Dependency maintenance

- Check for updates with `npx npm-check-updates`. Upgrade in a dedicated PR (`chore(deps): …`), then run the full E2E suite.
- **Pinned on purpose:** `typescript ~6.0` until `typescript-eslint` supports TypeScript 7.
- `npm audit` currently reports advisories in `tar` and `minimatch`. They're pulled in by electron-builder's packaging toolchain, not shipped in the app. The only automatic "fix" downgrades electron-builder to 24, which isn't acceptable. Re-check on each electron-builder release.
