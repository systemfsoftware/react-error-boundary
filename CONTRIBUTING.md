# Contributing

The library lives in [`packages/react-error-boundary`](packages/react-error-boundary). The repository root holds the workspace, the toolchain and the release configuration.

Thanks for your interest in contributing! Please open a GitHub issue for discussion _before_ submitting any significant change to the API, including new features or functionality. Please don't submit code written by code-generation tools such as Copilot or Claude without first reviewing and testing it.

## Setup

The toolchain is pinned in `flake.nix`. With Nix installed:

```sh
nix develop
pnpm install
```

## Checks

```sh
pnpm test
pnpm typecheck
pnpm lint
pnpm format:check
```

Unit tests live next to the code they cover in `packages/react-error-boundary/src`, and run in jsdom through [vitest](https://vitest.dev/). The test setup is in `packages/react-error-boundary/vitest.setup.ts`.

## Changes and releases

Each change to the package carries a changeset intent in [`.changeset/`](.changeset/README.md). Pull requests merge through the merge queue once CI is green. The Release workflow turns pending intents into a version pull request, writes `CHANGELOG.md`, tags the release and publishes to npm through trusted publishing, with no npm token stored in the repository.
