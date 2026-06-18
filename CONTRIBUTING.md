# Contributing

Thanks for your interest. craft-control is a small, focused codebase — keep it
that way.

## Setup

```bash
make install
make test
```

## Principles

- **Pure functions, unit-tested.** The miners' real logic lives in pure
  functions in `tools/lib/` with synthetic-fixture tests. The CLIs are thin
  integration shells. New logic should follow the same split.
- **Deterministic measuring.** No LLM in the extraction — metrics must be
  reproducible. Interpretation (the prose) is the LLM's job, via `/refresh` and
  `/synthesize`.
- **Local + private.** Never add a feature that sends user data anywhere but
  their own GitHub. Keep `analysis/` and `data/` gitignored.
- **Config over hardcoding.** Anything user-specific goes through
  `craft-control.config.json` / `tools/lib/config.ts`.

## Adding a dimension

See the "Extending it" section of the README — add tested lib functions, an
aggregator, a renderer, a CLI, a `make` target, and a `framework/<x>/` folder.

## Pull requests

- Run `make test` and `bunx tsc --noEmit` before opening a PR.
- Use conventional commit messages (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- Keep PRs focused; one concern per PR.
