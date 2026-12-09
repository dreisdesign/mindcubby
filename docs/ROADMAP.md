# MindCubby Roadmap

**Purpose:** Preserve ideas that are not ready for implementation without turning them into competing project plans.

Use this file as the intake and cross-project idea index. Approved cross-project work and its linear status belong in the [Master Plan](./planning/README.md). App-specific work belongs in the nearest app `ROADMAP.md`.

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
| Grabber public rename | Complete | [Master Plan — Stage 1](./planning/README.md#1-rename-gcoder-to-grabber-at-the-existing-route) | Public copy changed without route or storage changes |
| 3D-app return navigation | Complete | [Master Plan — Stage 2](./planning/README.md#2-add-clear-return-navigation) | Native launcher added to all three 3D apps |
| Canonical app route migration | Blocked | [Master Plan — Stages 3–7](./planning/README.md#3-confirm-the-hosting-redirect-layer) | Requires a verified 301 mechanism |
| Portfolio follow-up | Blocked | [Master Plan — Stage 8](./planning/README.md#8-resolve-external-dependencies) | Requires the separate portfolio repository |

## App Roadmaps

| App | Roadmap | Current Note |
|---|---|---|
| Grabber | [3d app roadmap](../3d/apps/grabber/ROADMAP.md) | Functional parser is complete; future work is extension/UX |
| Rotater | [Rotater roadmap](../3d/apps/rotater/ROADMAP.md) | Detailed dependency-aware roadmap already exists |
| Spooler | [Spooler roadmap](../3d/apps/spooler/ROADMAP.md) | Focus on data import/inventory before broad redesign |
| Focus Timer | [Timer roadmap](../labs/timer/ROADMAP.md) | No detailed feature backlog currently recorded |
| DailyNote | [DailyNote roadmap](../labs/note/ROADMAP.md) | Product ideas can be added as they emerge |
| Pad | [Pad roadmap](../labs/pad/ROADMAP.md) | Clear drawing-tool backlog |
| Tracker | [Tracker roadmap](../labs/tracker/ROADMAP.md) | Mostly validation and documentation follow-ups |
| Today List | [Today List roadmap](../labs/today-list/ROADMAP.md) | Data and collaboration ideas need explicit product design |
| Posts for Pause | [Posts for Pause roadmap](../labs/postsforpause/ROADMAP.md) | Publishing/route work is clearer than feature work |

## Idea Intake

### Grabber

- Copy Markdown directly to the clipboard.
- Drag-and-drop upload.
- Multiple-file/batch processing.
- Multi-file settings comparison with explicit matching, different, missing, and unsupported states.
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
- Native 3D-app Home/All Apps launcher complete; standardize the Productivity Apps launcher in a later shared-navigation pass.
- Portfolio navigation/About/case-study links to canonical MindCubby URLs.
- `postsforpause.com` has expired; remove remaining active references and rely on the canonical MindCubby Posts for Pause route.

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
3. Move approved cross-project work into the [Master Plan](./planning/README.md) when behavior, dependencies, and acceptance criteria are ready.
4. Create an additional focused spec only when the master-plan entry cannot hold the necessary implementation detail.
5. Do not use a numbered phase as the idea name.
