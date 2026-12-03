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
| `npm run electron:build:win` | Windows x64 + arm64 | NSIS installer (`API Tester Setup <version>.exe`, x64 and arm64 in one) + portable x64 EXE |
| `npm run electron:build:all` | macOS, Windows, Linux | All of the above + AppImage, deb, rpm |
| `npm run electron:build` | Current OS defaults | — |

Release builds run on each target OS in CI (see below). Locally, cross-compiling has limits: build macOS artifacts on macOS; Windows installers build from macOS without Wine (verified with electron-builder 26.18); Linux `rpm` needs `rpmbuild`, and `deb` needs `linux.maintainer` (set).

### Platform notes

- **No 32-bit Windows:** Electron no longer ships `win32-ia32` binaries for Electron 45, so `ia32` isn't a target.
- **Window controls:** the window uses `titleBarStyle: 'hidden'` so the header doubles as the title bar. On Windows and Linux this hides minimize, maximize and close unless `titleBarOverlay` is set, so `electron/main.ts` enables it in the header colour. Keep its `color` and `height` in sync with `theme.palette.primary.main` and `HEADER_HEIGHT` in `src/theme.ts`.
- **electron-builder 26 config:** `publisherName` lives under `win.signtoolOptions`, not directly under `win`.

### Prerequisites

- **Icons** in `build/`: `icon.icns` (macOS), `icon.ico` (Windows), `icon.png` (Linux, 512 px or more). They're **not in the repository yet**, so packaging uses the default Electron icon or fails on some targets. See `build/README.md` for how to generate them.
- **macOS signing and notarisation:** the config enables `hardenedRuntime` with `build/entitlements.mac.plist`. Signing needs a *Developer ID Application* certificate in the keychain (or `CSC_LINK`/`CSC_KEY_PASSWORD`). Notarisation needs `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD` and `APPLE_TEAM_ID`. Without them, electron-builder produces an unsigned build that Gatekeeper blocks on other machines.
- **Windows signing:** no certificate is configured and `verifyUpdateCodeSignature` is `false`. Unsigned installers trigger SmartScreen warnings.

## Versioning

- Follow **Semantic Versioning** in `package.json#version` (currently `0.0.0`, pre-release).
  - MAJOR: incompatible data-file change (see [schema evolution](data-model-and-persistence.md#schema-evolution))
  - MINOR: new user-visible feature
  - PATCH: bug fixes only
- Tag releases `vX.Y.Z` on `main`. A tag with a suffix (`v1.2.0-beta.1`) is published as a **pre-release**.
- Release notes are generated from merged PRs, with the download and install instructions from `.github/release-notes.md` at the top. Edit the release afterwards to add highlights or **Known issues**.

## Continuous integration and releases (GitHub Actions)

| Workflow | Runs on | What it does |
|---|---|---|
| `.github/workflows/ci.yml` | Every PR, and pushes to `main` | Lint, `typecheck:e2e`, `build` (includes `tsc -b`), unit tests, then the full E2E suite on Ubuntu under `xvfb`. On failure it uploads the Playwright report as an artifact |
| `.github/workflows/release.yml` | Tags `v*`; PRs that change packaging (`package.json`, `electron/`, `build/`, the workflow); manual runs | Builds installers natively on `macos-latest`, `windows-latest` and `ubuntu-latest`. On a tag, a final job creates the GitHub Release with all installers attached. Otherwise the installers are kept as workflow artifacts for 14 days |

```mermaid
flowchart LR
    tag[git push origin vX.Y.Z] --> mac[Package macOS<br/>dmg + zip, arm64 + x64]
    tag --> win[Package Windows<br/>NSIS x64+arm64, portable]
    tag --> lin[Package Linux<br/>AppImage, deb, rpm]
    mac --> pub[Publish job<br/>gh release create]
    win --> pub
    lin --> pub
```

Design notes:
- **One publishing job.** Each OS job only uploads artifacts (`--publish never`); the `publish` job downloads them all and creates the release once. This avoids the race where parallel electron-builder jobs create duplicate draft releases.
- **Tag/version guard.** Packaging fails if the tag isn't `v` + `package.json#version`, so artifact names and the release always agree.
- **Unsigned builds.** No signing secrets are configured. macOS builds are **ad-hoc signed** (`-c.mac.identity=-`) so Apple Silicon Macs report an unidentified developer instead of a "damaged" app; this needs the `com.apple.security.cs.disable-library-validation` entitlement in `build/entitlements.mac.plist`. `CSC_FOR_PULL_REQUEST=true` makes PR builds sign too (electron-builder skips signing on PRs by default), and a `codesign --verify --deep --strict` step fails the job if the signature or hardened runtime is missing. Windows installers trigger SmartScreen.
- **Artifact names** have no spaces (`artifactName` in `package.json#build`), so download URLs are stable: `API-Tester-<version>-mac-arm64.dmg`, `API-Tester-Setup-<version>.exe`, `API-Tester-Portable-<version>.exe`, `API-Tester-<version>-linux-<arch>.AppImage`/`.deb`/`.rpm`.

### Adding code signing later

| Platform | Secrets to add (repository settings › Secrets and variables › Actions) | Workflow change |
|---|---|---|
| macOS | `CSC_LINK` (base64 `.p12` of a *Developer ID Application* certificate), `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | Remove `-c.mac.identity=-` and `CSC_IDENTITY_AUTO_DISCOVERY`; pass the secrets as `env` on the macOS job. electron-builder signs and notarises |
| Windows | `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD` (or Azure Trusted Signing settings) | Pass them as `env` on the Windows job |

## Release checklist

1. `main` is green in CI.
2. Screenshots are current: run `npm run test:e2e:docs` if the UI changed, and review the image diff.
3. Bump the version in a PR: `npm version X.Y.Z --no-git-tag-version`, commit `chore(release): vX.Y.Z`, merge.
4. Tag the merge commit on `main` and push the tag:
   ```bash
   git switch main && git pull
   git tag vX.Y.Z && git push origin vX.Y.Z
   ```
5. Watch the **Release** workflow (`gh run watch`). When it finishes, the release is on the Releases page.
6. Smoke-test the published installers on each OS: install, launch, send a request, save it, restart, confirm it persists.
7. If something is wrong: delete the release and the tag (`gh release delete vX.Y.Z --cleanup-tag`), fix, and release a new patch version. Don't re-use a published version number.

## Dependency maintenance

- Check for updates with `npx npm-check-updates`. Upgrade in a dedicated PR (`chore(deps): …`), then run the full E2E suite.
- **Pinned on purpose:**
  - `typescript ~6.0` until `typescript-eslint` supports TypeScript 7.
  - `vite 8.3.8` (exact): the newest version allowed by the organisation's dependency policy. Don't let `npm-check-updates` raise it; check `npm ls vite` shows only 8.3.8 after any upgrade.
- `npm audit` currently reports advisories in `tar` and `minimatch`. They're pulled in by electron-builder's packaging toolchain, not shipped in the app. The only automatic "fix" downgrades electron-builder to 24, which isn't acceptable. Re-check on each electron-builder release.
