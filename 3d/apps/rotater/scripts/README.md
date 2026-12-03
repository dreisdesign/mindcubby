# Rotater Scripts

Run commands from `3d/apps/rotater/` unless noted otherwise.

## Active

| Command | Purpose |
|---|---|
| `npm run bump:build -- <version>` | Update the single-source Rotater build/version metadata |
| `npm run test:smoke` | Run file, JSON, and JavaScript regression checks |
| `npm run shots` | Capture default responsive screenshots against the local server |
| `npm run shots:states` | Capture default, export, and collapsed-sidebar states |
| `npm run setup:precommit-smoke` | Enable the repository's versioned `.githooks/pre-commit` |
| `npm run remove:precommit-smoke` | Disable that versioned repository hook locally |

The repository-root `npm run setup:git-hooks` is the canonical setup command. The Rotater alias is retained for compatibility.

## Archived

`archive/setup-precommit-screenshots.mjs` attempted to install an app-local Git hook under a non-repository `.git/hooks` path. It is preserved for history but is not an active package command.
