# Repository Scripts

## Active

| Script | Purpose | Invocation |
|---|---|---|
| `optimize-previews.mjs` | Generate 384px JPEG app previews from source PNGs | `npm run optimize-previews` |
| `setup-git-hooks.mjs` | Enable the versioned pre-commit hook in this clone | `npm run setup:git-hooks` |
| `dev-server-https.py` | Serve the repository over local HTTPS | `python3 scripts/dev-server-https.py` |

`dev-server-https.py` expects a certificate and key at `~/.mindcubby_certs/cert.pem` and `~/.mindcubby_certs/key.pem`.

## Archived

Files under `scripts/archive/` are retained for history and are not active repository tooling:

- `migrate-to-labs-page-layout.py` — completed one-off Smoothie page migration
- `test-health.sh` — legacy API health check from an obsolete backend-hosting setup

Do not add archived scripts to `package.json` without re-validating their assumptions.

Script cleanup must preserve files in this archive or in macOS Trash. Do not permanently delete obsolete scripts from the workspace.
