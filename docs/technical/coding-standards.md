# Coding standards

These rules exist to keep the codebase consistent and reviewable. If a rule gets in the way, propose a change to this page in a PR; don't quietly diverge from it.

## TypeScript

- `strict` mode everywhere. **No `any`.** Use `unknown` plus a type guard (`src/utils/typeGuards.ts`).
- Prefer `type`-only imports (`import type { … }`); `verbatimModuleSyntax` is on.
- Model closed sets as `as const` objects plus a derived union (see `ApiErrorCode`). Don't use `enum` (`erasableSyntaxOnly`).
- Public functions in `services/` get a one-line JSDoc that says *what*, plus *why* when it isn't obvious.

## React

- Function components and hooks only. The single class component is `ErrorBoundary`, because React requires a class there.
- **State lives at the lowest component that needs it.** Persisted, app-wide data goes in `AppDataContext`; nothing else does.
- **Don't mirror props into state with `useEffect`** unless you're deliberately initialising from them once. That pattern caused the parameter-sync bug described in [Architecture §3.2](architecture.md#32-state-ownership). The lint rule `react-hooks/set-state-in-effect` is a warning today because of 6 existing occurrences (TD-4). Don't add new ones.
- Memoise (`useMemo`, `useCallback`, `memo`) where a child is memoised or a computation is non-trivial. Don't memoise by default.
- Every interactive element must have an accessible name. Icon-only buttons need an `aria-label` that names the target, for example `` aria-label={`Delete collection ${name}`} ``.

## Styling

- Use MUI components and the `sx` prop. No global CSS files, and no hard-coded colours outside `theme.ts`. The exception is the HTTP method colours in `CollectionItem`, which should move into the theme (TD-9).

## File and naming conventions

| Item | Convention | Example |
|---|---|---|
| Component file | `PascalCase.tsx`, one default-exported component | `SaveToCollectionDialog.tsx` |
| Feature folder | `PascalCase/` | `CollectionsPanel/` |
| Hook | `useCamelCase.ts` | `useRequestExecution.ts` |
| Service | `PascalCaseService.ts`, exported class or singleton | `UrlService.ts` |
| E2E spec | `NN-feature.spec.ts` | `04-collections.spec.ts` |
| IPC channel | `area:verb` | `storage:save` |

Formatting: 4-space indent and no semicolons in `src/` and `e2e/`; 2-space indent in config files. There's no auto-formatter, so match the surrounding code.

## Linting

`npm run lint` must report **0 errors**. Warnings are allowed only for the tracked `set-state-in-effect` cases. Use `// eslint-disable-next-line <rule> -- <reason>` sparingly, always with a reason.

## Git workflow

- **Trunk-based.** `main` is always releasable. Work on short-lived branches named `<type>/<short-description>`, for example `feat/env-variable-substitution` or `fix/param-sync`.
- **Conventional Commits:** `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, `ci:`. Use an imperative subject of 72 characters or fewer, and a body that explains *why*.
- Rebase on `main` before opening a PR; squash-merge.
- Never commit generated output (`dist*`, `release/`, `test-results/`), secrets, or a personal data file.

## Pull requests

PR description template:

```markdown
## What
<one paragraph>

## Why
<problem / issue link>

## How tested
- [ ] npm run lint
- [ ] npm run test:e2e  (N passed)
- [ ] Manual: <steps>

## Screenshots
<if UI changed: regenerated with npm run test:e2e:docs>
```

At least one approving review is required. Reviewers check correctness first, then tests, then docs, then style.

## Definition of done

A change is done when all of these hold:

1. Lint passes with 0 errors, and `tsc -b` and `npm run typecheck:e2e` pass.
2. `npm test` and `npm run test:e2e` are green.
3. User-visible behaviour is covered by an E2E test; pure logic with many cases (parsers, validators) also gets unit tests.
4. The **User Guide** page for the feature is updated, and its screenshots are regenerated if the UI changed.
5. **Technical docs** are updated if architecture, data model, IPC, scripts or conventions changed. Significant decisions get an [ADR](adr/README.md).
6. If the change fixes a known issue, its `test.fail()` marker and its entry in [Known issues](known-issues.md) are removed.
