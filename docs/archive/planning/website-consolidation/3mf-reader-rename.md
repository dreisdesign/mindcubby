# Website Consolidation — 3MF Reader Rename

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

**Status:** Planning  
**Parent plan:** [Website consolidation overview](./README.md)

## Objective

Rename the public GCODER product to **3MF Reader** before changing its route, while preserving all parsing and saved-session behavior.

## Locked Decisions

- Public name: **3MF Reader**
- Final slug: `3mf-reader`
- Keep `.gcode` input for compatibility.
- Keep the G-code limitation message; full per-STL object fidelity remains a 3MF guarantee.
- Do not rewrite the parser as part of the rename.
- Do not rename `g-coder_*` localStorage keys during Step 1.
- Do not rename the `gcoder` source folder, asset paths, package name, parser globals, or `GCODERPrintGuide` API during Step 1.

## User-Facing Surfaces to Update

- Page heading and browser title
- App/PWA metadata and Apple shortcut title
- Product-card title, description, screenshot alt text, and logo label
- Status messages, alerts, errors, and Markdown attribution
- Exported ZIP naming
- Root README and `3d/README.md`
- App README, privacy policy, brief, changelog, and package description
- Active contributor/site references that present the product name

## Two-Commit Strategy

1. Rename the public product at the existing `/3d/apps/gcoder/` route.
2. Deploy and verify the rename.
3. In the separate route-migration commit, move the folder to `/apps/3mf-reader/`.

This keeps branding rollback independent from route rollback.

## Verification

- [ ] The supplied representative 3MF still reports 2 STL files, 13 object overrides, 8 height modifiers, and 642 global settings.
- [ ] JSON/CSV data is unchanged except for intentional user-facing attribution text.
- [ ] Markdown opens and names **3MF Reader**.
- [ ] ZIP export still includes the exact original file.
- [ ] Existing GCODER localStorage sessions restore.
- [ ] No `g-coder_*` key is renamed or discarded.
- [ ] The existing `/3d/apps/gcoder/` route remains functional.
- [ ] Parser tests and phone-width overflow checks pass.

## Rollback

Revert the user-facing rename commit only. Do not migrate folders or storage keys in the rollback.
