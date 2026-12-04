# Repository Organization — Documentation Conventions

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

**Parent plan:** [Repository Organization](./README.md)

## Root-Level Documents

Keep root documentation minimal:

- `README.md` — repository overview and entry points
- `docs/README.md` — documentation index
- `docs/ROADMAP.md` — cross-project idea backlog
- `docs/planning/` — active, outcome-named workstreams
- `docs/guides/` — contributor guides
- `docs/archive/` — historical tracked documents

## Active Workstream Naming

Use outcome names:

- `website-consolidation`
- `smoothie-component-namespace`
- `app-navigation-refresh`
- `inventory-management`

Avoid:

- `phase-2`
- `new-plan`
- `updated-plan-final`
- generic `plan-v3`

Historical filenames may retain an old phase number when changing the name would erase context, but they belong under an archive.

## App Root Documents

Each substantial app retains:

- `README.md` — what it is, supported behavior, links, and development commands
- `CHANGELOG.md` — completed/released work
- `ROADMAP.md` — incomplete/future ideas and dependencies

Add `PRIVACY.md` or other policy docs only when the app needs them.

## Supporting Documents

| Location | Purpose |
|---|---|
| `docs/guides/` | Current reference and how-to documentation |
| `docs/planning/` | Active feature/refactor specs with acceptance criteria |
| `docs/reference/` | Stable source/reference material |
| `docs/testing/` | Repeatable test procedures |
| `docs/archive/` | Completed migration plans, old reports, snapshots, and superseded guides |

Documentation is never permanently deleted as part of cleanup. Move superseded tracked files into lowercase `docs/archive/`. Move local-only source history into ignored `_archive/`, or into macOS Trash if it should leave the workspace.

Do not use uppercase `_ARCHIVE/`, mixed `archive/`/`_archive/` pairs, or `_archived/`. Preserve legacy casing only while a one-time cleanup move is in progress.

## Archive Banner

Archived implementation plans should start with:

```md
> **ARCHIVED / HISTORICAL**
> This document records a completed or superseded effort. Do not use it as the current implementation plan.
```

## Roadmap Intake

1. Capture a vague idea in [docs/ROADMAP.md](../../../ROADMAP.md).
2. Move it to an app roadmap when ownership is clear.
3. Create a focused plan only when acceptance criteria and dependencies are known.
4. Keep completed work in the changelog, not the roadmap.

## Validation

- Local Markdown links must resolve.
- README commands must match the file system.
- Archived documents should not be linked as current guidance.
- One topic should have one current source of truth.
