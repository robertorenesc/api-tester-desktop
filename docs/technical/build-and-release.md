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
| `npm run electron:build:win` | Windows x64 + arm64 | NSIS installer (`API-Tester-Setup-<version>.exe`, x64 and arm64 in one) + portable x64 EXE and ZIP |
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

Releases are **automatic**: every merge to `main` that changes the app is released once CI passes.

- The version follows **Semantic Versioning** and lives in the **git tags** (`vX.Y.Z`). `package.json#version` in the repository isn't updated: the Release workflow sets it in the build only. Don't bump it by hand.
- The bump comes from the [Conventional Commits](https://www.conventionalcommits.org/) prefix of the commits since the last tag. With squash merges, that's the **PR title**, so write it carefully:

  | PR title | Bump | Example |
  |---|---|---|
  | `feat!: …`, `fix!: …`, or a `BREAKING CHANGE:` line in the body | major | 1.4.2 → 2.0.0 |
  | `feat: …` | minor | 1.4.2 → 1.5.0 |
  | anything else (`fix:`, `chore:`, `refactor:` …) | patch | 1.4.2 → 1.4.3 |

  Use major for an incompatible data-file change (see [schema evolution](data-model-and-persistence.md#schema-evolution)).
- **No release** when everything changed since the last tag is outside the app: `docs/`, `e2e/`, `.github/`, `.vscode/`, `*.md`, `*.test.ts`, the Playwright and Vitest configs. The next app change is released together with them.
- Preview what the next release would be: `.github/scripts/next-version.sh` (needs the tags: `git fetch --tags`).
- Release notes are generated from merged PRs, with the download and install instructions from `.github/release-notes.md` at the top. Edit the release afterwards to add highlights or **Known issues**.

## Continuous integration and releases (GitHub Actions)

| Workflow | Runs on | What it does |
|---|---|---|
| `.github/workflows/ci.yml` | Every PR, and pushes to `main` | Lint, `typecheck:e2e`, `build` (includes `tsc -b`), unit tests, then the full E2E suite on Ubuntu under `xvfb`. On failure it uploads the Playwright report as an artifact |
| `.github/workflows/release.yml` | After **CI succeeds on `main`** (`workflow_run`); PRs that change packaging (`package.json`, `electron/`, `build/`, the workflow); manual runs | Decides the next version, builds installers natively on `macos-latest`, `windows-latest` and `ubuntu-latest`, then creates the tag and the GitHub Release with all installers attached. On PRs it only builds, and keeps the installers as workflow artifacts for 14 days |

```mermaid
flowchart LR
    merge[PR merged to main] --> ci[CI<br/>lint, types, unit, E2E]
    ci -- success --> ver[Decide the version<br/>next-version.sh]
    ver -- only docs/tests/CI --> skip[No release]
    ver -- app changed --> mac[Package macOS<br/>dmg + zip, arm64 + x64]
    ver --> win[Package Windows<br/>NSIS x64+arm64, portable exe + zip]
    ver -.-> lin[Package Linux<br/>disabled]
    mac --> pub[Publish job<br/>tag + gh release create]
    win --> pub
    lin --> pub
```

Design notes:
- **One publishing job.** Each OS job only uploads artifacts (`--publish never`); the `publish` job downloads them all and creates the release once. This avoids the race where parallel electron-builder jobs create duplicate draft releases.
- **Release only after green CI.** The workflow is triggered by the CI run on `main` finishing, and only proceeds if it succeeded on a push to this repository. Releases run one at a time; if two merges land close together, the later one includes both.
- **The workflow creates the tag** (`gh release create --target <sha>`), with the version also written into `package.json` inside the build, so artifact names and the release always agree. Tags pushed with the workflow token don't trigger other workflows, so there's no second run.
- **Unsigned builds.** No signing secrets are configured. macOS builds are **ad-hoc signed** (`-c.mac.identity=-`) so Apple Silicon Macs report an unidentified developer instead of a "damaged" app; this needs the `com.apple.security.cs.disable-library-validation` entitlement in `build/entitlements.mac.plist`. `CSC_FOR_PULL_REQUEST=true` makes PR builds sign too (electron-builder skips signing on PRs by default), and a `codesign --verify --deep --strict` step fails the job if the signature or hardened runtime is missing. Windows installers trigger SmartScreen.
- **Linux installers are disabled.** The Linux entry of the packaging matrix is commented out, and so are the Linux rows in `.github/release-notes.md` and `docs/user/01-getting-started.md`; uncomment all three to bring them back. The Linux packaging config in `package.json` is kept, and `npx electron-builder --linux` still works locally. E2E tests still run on Linux in CI.
- **Artifact names** have no spaces (`artifactName` in `package.json#build`), so download URLs are stable: `API-Tester-<version>-mac-arm64.dmg`, `API-Tester-Setup-<version>.exe`, `API-Tester-Portable-<version>.exe`, `API-Tester-Portable-<version>.zip` (the unpacked app, x64; it uses `win.artifactName`, while NSIS and portable set their own), `API-Tester-<version>-linux-<arch>.AppImage`/`.deb`/`.rpm`.

### Adding code signing later

| Platform | Secrets to add (repository settings › Secrets and variables › Actions) | Workflow change |
|---|---|---|
| macOS | `CSC_LINK` (base64 `.p12` of a *Developer ID Application* certificate), `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | Remove `-c.mac.identity=-` and `CSC_IDENTITY_AUTO_DISCOVERY`; pass the secrets as `env` on the macOS job. electron-builder signs and notarises |
| Windows | `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD` (or Azure Trusted Signing settings) | Pass them as `env` on the Windows job |

## Release checklist

Normally nothing: merge the PR with a correct Conventional Commits title, and the release appears on the Releases page about 10 minutes after CI passes (Actions › **Release**).

- **Force a release** (for example after a docs-only change, or to choose the bump): Actions › **Release** › **Run workflow** on `main`, and pick `patch`, `minor` or `major`.
- **Screenshots:** if the UI changed, run `npm run test:e2e:docs` in the PR and commit the updated images, so the User Guide matches the release.
- **Smoke-test** the published installers on each OS: install, launch, send a request, save it, restart, confirm it persists.
- **If a release is broken:** delete it and its tag (`gh release delete vX.Y.Z --cleanup-tag`), merge the fix; it's released as a new version. Don't re-use a published version number.

## Dependency maintenance

- Check for updates with `npx npm-check-updates`. Upgrade in a dedicated PR (`chore(deps): …`), then run the full E2E suite.
- **Pinned on purpose:**
  - `typescript ~6.0` until `typescript-eslint` supports TypeScript 7.
  - `vite 8.3.8` (exact): the newest version allowed by the organisation's dependency policy. Don't let `npm-check-updates` raise it; check `npm ls vite` shows only 8.3.8 after any upgrade.
- `npm audit` currently reports advisories in `tar` and `minimatch`. They're pulled in by electron-builder's packaging toolchain, not shipped in the app. The only automatic "fix" downgrades electron-builder to 24, which isn't acceptable. Re-check on each electron-builder release.
