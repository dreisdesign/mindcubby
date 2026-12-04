# Repository Organization — Scripts & Assets

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

**Parent plan:** [Repository Organization](./README.md)

## Scripts

### Keep Active

A script may stay active when:

- It is called by a package command or documented workflow.
- It is still referenced by a repeatable maintenance task.
- It runs successfully from its final path.

### Archive

A script should move to `scripts/archive/` when:

- It was a one-time migration.
- It targets removed files or infrastructure.
- It duplicates another working script.
- It no longer parses current data/code.

Archive moves are content-preserving; execution status is documented.

Never permanently delete obsolete tooling or assets. If tracked history is no longer needed, move it to `archive/`. If the file is ignored or local-only, move it to macOS Trash rather than using `rm` or `git clean`.

## Proposed Changes

- Move root `.dev-server-https.py` to `scripts/dev-server-https.py` and remove its hard-coded repository path.
- Archive root `test-health.sh` because this static site has no `/api/health-check` endpoint.
- Archive root `migrate-to-labs-page-layout.py` because the migration is complete.
- Move Spooler's valid timestamp updater to `scripts/`.
- Move Spooler's duplicated/broken validators to `scripts/archive/` until a maintained parser exists.
- Move the Focus Timer v2.4.2 test script to `scripts/archive/`; it targets removed legacy files.

## Assets

### Root

Keep only active PWA/browser assets at the repository root:

- `favicon.png`
- `apple-touch-icon.png`
- `icon-192.png`
- `icon-512.png`

Unreferenced root logo exports are copied to ignored `assets/logos/_archive/` after byte identity and zero-reference checks. Keep the tracked originals until a separate, explicit removal decision is approved; do not create a parallel tracked `assets/logos/archive/`.

### App Assets

Do not bulk-move app images, SVGs, manifests, or CSVs. Audit:

1. HTML/CSS/JS references
2. Manifest/icon references
3. Service-worker precache lists
4. README links
5. Open Graph and generated download paths

After that:

- Keep active runtime assets beside the app or in an app `assets/` folder.
- Keep reference/source data in `data/` or `docs/reference/`.
- Move unused local exports to `_archive/` after verifying zero references; tracked historical/reference material remains in documented lowercase `archive/` folders.

## Validation

- [ ] Active scripts parse and run from their final location.
- [ ] Archived scripts are not listed as package commands.
- [ ] App runtime assets still return 200.
- [ ] PWA manifests resolve all icon paths.
- [ ] README asset/document links resolve.
- [ ] Moved binaries are byte-identical to originals when preservation is the goal.
- [ ] Any tracked root logo removal is a separate reviewed decision, not part of the organization-only commit.
- [ ] Removed local-only files were moved to macOS Trash, not permanently deleted.
- [ ] `assets/logos/` has one archive convention: ignored `_archive/`.

## Deferred Link Audit

The cleanup validates the repository entry docs and moved/active app docs. A later hygiene pass should audit legacy Smoothie library notes and ignored/local archive documents separately, so obsolete references are not mistaken for current app failures.

## Logo Asset Audit

A 2026-12-02 exact-reference scan found:

- 25 active tracked image assets
- 37 tracked logo/preview assets with no exact non-archived repository reference
- 6 files under nested `Logos/` and `3D/` source-export folders — recommended for ignored `_archive/source-exports/`
- 12 unused PNG app-logo alternates — retain pending external/direct-URL review
- 1 unreferenced `GCODER-UPLOAD.jpg`

The recommended asset batch moves 25 confirmed source/legacy/orphan files into ignored `_archive/` folders. Each local archive must include a SHA-256 manifest comparing the moved file to its `HEAD` source. The detailed reversible inventory is maintained in [assets/logos/README.md](../../../../assets/logos/README.md).
