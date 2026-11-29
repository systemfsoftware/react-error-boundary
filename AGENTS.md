# react-error-boundary

`@systemfsoftware/react-error-boundary` is a reusable React error boundary component. The package is the react-error-boundary 6.1.6 library under the `@systemfsoftware` scope; its public API is unchanged.

## Map

| Path                             | What belongs there                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `packages/react-error-boundary/` | The published library: `src/` (library code with co-located tests), build, lint and test configuration |
| `.changeset/`                    | One intent file per change to the published package                                                    |
| `.github/`                       | CI, release and merge-queue workflows that call the shared systemfsoftware reusable workflows          |
| `flake.nix`                      | The Nix dev shell that pins Node.js and pnpm                                                           |

## Commands

Run the checks from the repository root, inside the dev shell (`nix develop`):

```sh
pnpm install
pnpm test
pnpm typecheck
pnpm lint
pnpm format:check
```

## Rules

- Keep the public API exactly as it is in the exports of `packages/react-error-boundary/src/index.ts`. A change to an export is a breaking change for consumers.
- Every change to the published package carries a changeset in `.changeset/`.
- Tests run under vitest in jsdom. Keep the assertions of an existing test when changing the code it covers.
- Keep `LICENSE` and the upstream copyright notice as they are.
