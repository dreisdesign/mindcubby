# MindCubby Repository Instructions

## Start Here

1. Read `docs/README.md` for the repository documentation index.
2. Use `docs/planning/README.md` as the single active cross-project plan and decision log.
3. Use `docs/reference/site-routing.md` as the route inventory before changing public paths, redirects, PWA scopes, or navigation destinations.
4. Use the nearest app `README.md`, `ROADMAP.md`, and `docs/README.md` for scoped work.
5. Treat `docs/archive/` and app `docs/archive/` folders as historical context, never current source of truth.

## Organization Conventions

- Keep the current cross-project sequence in `docs/planning/README.md`; archive superseded detail under `docs/archive/planning/`.
- Keep repository guides in `docs/guides/`.
- Keep tracked historical documents in lowercase `docs/archive/`.
- Keep ignored local-only history in lowercase `_archive/`.
- Keep reusable scripts in `scripts/`; completed one-off scripts belong in `scripts/archive/`.
- Do not force-track ignored `_archive/`, `_IGNORE/`, credentials, code workspaces, or local test output.
- For tracked repository history use lowercase `archive/`; for ignored local-only history use lowercase `_archive/`. `_IGNORE/` and uppercase `_ARCHIVE/` are legacy names to consolidate, not create.

## File Safety

- Prefer moves over deletion.
- Never permanently delete files during cleanup.
- Move tracked history to an archive; move local-only discards to macOS Trash.
- Verify references before moving runtime assets or changing public paths.

## Runtime and Validation

- Preserve stable public URLs and localStorage keys unless the active plan explicitly calls for migration.
- Use app-specific tests before broader validation.
- After editing a file, validate diagnostics and the smallest relevant test/build command.
- Keep public app paths and PWA/service-worker scope changes in separate, reviewed commits from documentation or branding changes.
