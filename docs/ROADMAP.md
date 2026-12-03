# MindCubby Roadmap

**Purpose:** Preserve ideas that are not ready for implementation without turning them into competing project plans.

Use this file as the intake and cross-project index. Detailed, approved work belongs in an app-specific `ROADMAP.md` or a focused plan under `docs/planning/`.

## Status Language

| Status | Meaning |
|---|---|
| Idea | Worth remembering; not scoped or approved |
| Needs design | Problem is real, but UX/behavior is undecided |
| Details | Direction is known; acceptance criteria are incomplete |
| Ready | Safe to create an implementation plan |
| Blocked | Depends on infrastructure, another workstream, or an explicit product decision |

## Active Cross-Project Work

| Workstream | Status | Source of Truth | Why It Comes First |
|---|---|---|---|
| Repository documentation and utility organization | Ready for review | [Repository Organization](./planning/repository-organization/README.md) | Reduces ambiguity and broken links before route/code moves |
| Website consolidation | Ready/Blocked in part | [Website Consolidation](./planning/website-consolidation/README.md) | Needs a verified 301 mechanism before route migration |
| 3MF Reader naming and route migration | Details | [3MF Reader Rename](./planning/website-consolidation/3mf-reader-rename.md) | Depends on the general website-consolidation order |
| Smoothie public terminology cleanup | Ready | [Smoothie Terminology](./planning/website-consolidation/smoothie-terminology.md) | Can change copy without renaming the internal API |
| Portfolio follow-up | Blocked | [Portfolio Follow-up](./planning/website-consolidation/portfolio-follow-up.md) | Requires the separate portfolio repository |

## App Roadmaps

| App | Roadmap | Current Note |
|---|---|---|
| 3MF Reader | [3d app roadmap](../3d/apps/gcoder/ROADMAP.md) | Functional parser is complete; future work is extension/UX |
| Rotater | [Rotater roadmap](../3d/apps/rotater/ROADMAP.md) | Detailed dependency-aware roadmap already exists |
| Spooler | [Spooler roadmap](../3d/apps/spooler/ROADMAP.md) | Focus on data import/inventory before broad redesign |
| Focus Timer | [Timer roadmap](../labs/timer/ROADMAP.md) | No detailed feature backlog currently recorded |
| DailyNote | [DailyNote roadmap](../labs/note/ROADMAP.md) | Product ideas can be added as they emerge |
| Pad | [Pad roadmap](../labs/pad/ROADMAP.md) | Clear drawing-tool backlog |
| Tracker | [Tracker roadmap](../labs/tracker/ROADMAP.md) | Mostly validation and documentation follow-ups |
| Today List | [Today List roadmap](../labs/today-list/ROADMAP.md) | Data and collaboration ideas need explicit product design |
| Posts for Pause | [Posts for Pause roadmap](../labs/postsforpause/ROADMAP.md) | Publishing/route work is clearer than feature work |

## Idea Intake

### 3MF Reader

- Copy Markdown directly to the clipboard.
- Drag-and-drop upload.
- Multiple-file/batch processing.
- More slicer/project layouts outside current Orca/Elegoo coverage.
- Template/preset management for repeated exports.
- Printables integration, after URL and privacy boundaries are confirmed.

### Rotater

See the detailed [Rotater roadmap](../3d/apps/rotater/ROADMAP.md). Keep new ideas there when they have Rotater-specific dependencies; duplicate only the cross-project consequence here.

### Spooler

- Show/hide unused filament variants.
- CSV import.
- Inventory quantities, remaining weight, cost, dates, and location.
- Batch tag generation.
- QR fallback when NFC is unavailable.
- Smoothie component migration after inventory/data behavior is settled.

### Productivity Apps

- Pad: brush controls, color selection, undo/redo, keyboard shortcuts, export, and drawing metadata.
- Today List: tags/sorting, search, multi-list support, recurring tasks, sync, and collaboration.
- Tracker: shared-layout Storybook coverage and mobile breakpoint smoke testing.
- Timer and DailyNote: add only after a concrete problem or workflow is written; no speculative feature scope is currently approved.

### Smoothie Design System

- Major-version `smoothie-*` compatibility migration for the legacy `labs-*` component namespace.
- Narrow service-worker cache deletion to each app's cache family.
- Automated link/reference validation for component docs.
- Consolidated component/API reference generation only after naming and route stability improve.

### Site, Publishing, and Portfolio

- Verified edge-level 301 hosting for the website-consolidation route matrix.
- Consistent Home/All Apps navigation in every app.
- Portfolio navigation/About/case-study links to canonical MindCubby URLs.
- Decide before expiry whether `postsforpause.com` is worth renewing; if retained, replace its root-only redirect with a catch-all 301 because deep pages currently serve duplicate 200 content.

### Engineering Hygiene

- Per-app documentation indexes and archive boundaries.
- Repeatable link validation for moved docs and README references.
- Per-app script inventory with active versus archived status.
- Asset-reference audit before any asset moves or cleanup.
- Standard smoke-test entry point once app-specific checks are mapped.

## Intake Rule

When a new idea appears:

1. Add one concise row or bullet here if it crosses projects or lacks ownership.
2. Move it to the relevant app roadmap when an owner and outcome are clear.
3. Create a focused plan only when behavior, edge cases, dependencies, and acceptance criteria are ready.
4. Do not use a numbered phase as the idea name.
