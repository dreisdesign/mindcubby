# Repository Organization — App Folders

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

**Status:** In progress  
**Parent plan:** [Repository Organization](./README.md)

## Standard App Layout

Each app should converge on this layout without forcing runtime files into it:

```text
app/
├── README.md
├── CHANGELOG.md          # when the app maintains versioned history
├── ROADMAP.md
├── docs/
│   ├── README.md
│   ├── guides/
│   ├── planning/
│   ├── reference/
│   ├── testing/
│   └── archive/
├── scripts/
│   ├── README.md
│   └── archive/
├── tests/
└── runtime files/assets
```

Only create subfolders that are useful for that app. A simple app should not get empty ceremony. Every app has README and ROADMAP; retain CHANGELOG where released/versioned history already exists.

### Archive Naming

- `archive/` (lowercase, no underscore): tracked repository history. Use under `docs/`, `scripts/`, or `tests/` when the material should survive a fresh clone.
- `_archive/` (lowercase, leading underscore): ignored local-only history, source exports, old test files, or private scratch.
- `_ARCHIVE/` is legacy casing only and should be renamed to `_archive/` during cleanup.
- Do not keep both `archive/` and `_archive/` for the same content in one folder. Decide whether it must ship with the repository.

If an app file is removed from its original location:

- Prefer a tracked `docs/archive/` or `scripts/archive/` destination when the material belongs in repository history.
- Use ignored `_archive/` for local-only source history that should not enter a fresh clone.
- Use macOS Trash for ignored/local-only files that should leave the workspace.
- Never permanently delete the source as a cleanup step.
- Verify the destination exists before staging the old-path removal.

## Apply-by-App Plan

| App | Preserve at Root | Active Docs Destination | Historical Docs Destination | Utility/Test Action |
|---|---|---|---|---|
| 3MF Reader (currently GCODER folder) | README, CHANGELOG, ROADMAP, PRIVACY | `docs/guides/` only if a deeper guide is extracted later | Initial brief → `docs/archive/` | Keep parser tests under `tests/` |
| Rotater | README, CHANGELOG, ROADMAP | Design/lighting → `docs/guides/`; feature inventory/refactor → `docs/planning/` | Completed CSS modularization → `docs/archive/` | Keep existing `scripts/`; POC checks → `docs/testing/` |
| Spooler | README, ROADMAP | Design decisions → `docs/guides/`; material references → `docs/reference/` | Cross-check/testing snapshots → `docs/archive/` | Valid timestamp utility → `scripts/`; broken/duplicate validators → `scripts/archive/` |
| Focus Timer | README, CHANGELOG, ROADMAP | None required yet | Styling migration docs and old test → `docs/archive/`/`scripts/archive/` | Keep runtime `timer.js` |
| DailyNote | README, CHANGELOG, ROADMAP | Component API → `docs/guides/` | Migration reports and old CSS → `docs/archive/` | Move standalone checks to `tests/` |
| Pad | README, CHANGELOG, ROADMAP | None required yet | Design-system integration notes → `docs/archive/` | Fold TODO into ROADMAP |
| Tracker | README, CHANGELOG, ROADMAP | None required yet | Migration report → `docs/archive/` | Fold TODO into ROADMAP |
| Today List | README, CHANGELOG, ROADMAP | None required yet | Migration report → `docs/archive/` | Fold duplicate TODO into ROADMAP |
| Posts for Pause | README, ROADMAP | Route/content notes only if needed | Existing 404/source history remains runtime content unless proven unused | Add an app overview and future-idea placeholder |

## Per-App ROADMAP Rules

- Track only incomplete or future work.
- Move completed items to `CHANGELOG.md` when the app maintains one.
- Preserve idea-level items with `Idea` or `Needs design` status.
- Record dependencies explicitly.
- Link global work only; do not duplicate the website-consolidation plan inside every app.
- Replace active “Phase 1/2/3” milestone labels with outcome names or release targets.

## Per-App Cleanup Acceptance

For each app:

- [ ] Root docs contain only durable entry points and current policy.
- [ ] Historical work has a visible archive status.
- [ ] Current scripts run from their documented location or are explicitly archived.
- [ ] Tests live under `tests/`.
- [ ] README links resolve.
- [ ] Runtime paths are unchanged during organization-only work.
- [ ] A ROADMAP exists and captures incomplete ideas without pretending they are approved.
- [ ] No file was permanently deleted; every retained item has an archive destination and local-only removals went to Trash.
- [ ] No active folder contains both tracked `archive/` and ignored `_archive/` copies of the same material.
