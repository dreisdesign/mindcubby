# Spooler Scripts

## Active

- `update-timestamp.mjs` — updates the build timestamp in `index.html`

Run from the repository root:

```bash
node 3d/apps/spooler/scripts/update-timestamp.mjs
```

## Archived

Files under `scripts/archive/` are retained for history and are not active tooling:

- `update-timestamp.js` — incomplete duplicate
- `validate-config.js` — duplicate CommonJS-in-ESM utility
- `validate-config.cjs` — validator predating the current config syntax and currently unable to parse the full config

Before reintroducing validation, define a parser that understands the current HTML config format and add a repeatable package command or documented test.
