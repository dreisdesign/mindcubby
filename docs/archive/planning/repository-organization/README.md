# Repository Organization

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

**Status:** Ready for review  
**Approach:** Content-preserving cleanup before feature, route, or runtime changes

## Objective

Make root-level and per-app organization predictable without deleting history, changing runtime paths, or combining cleanup with a feature migration.

## Removal Safety Policy

Permanent deletion is not a cleanup method for this project.

1. If tracked repository history still has value, move it to lowercase `docs/archive/`, `scripts/archive/`, `data/reference/`, or an app-local tracked `archive/` folder.
2. If a file is local-only source history, scratch, or a legacy export that should not ship in a fresh clone, move it to lowercase `_archive/`, which is ignored by Git.
3. If a local/ignored file should leave the active workspace entirely, move it to the macOS Trash first.
4. Do not use `rm`, `git clean`, or Finder's permanent-delete workflow during organization.
5. Keep Trash recoverable until the resulting commit and deployed paths have been reviewed.
6. A Git patch may show the old path as `D`, but only after an equivalent destination is added or the file is intentionally retained in ignored `_archive/`. Confirm the handling before commit.

This policy applies to documents, scripts, assets, temporary outputs, and external-repository cleanup.

## Scope Buckets

| Bucket | Plan | Current Status |
|---|---|---|
| Documentation | [Documentation Conventions](./documentation-conventions.md) | Root and app-doc moves in progress |
| App folders | [App Folder Cleanup](./app-folders.md) | Inventory complete; non-destructive moves underway |
| Scripts and assets | [Scripts & Assets](./scripts-and-assets.md) | Active/archive utility split defined; asset cleanup limited to proven orphans |
| Website outcome work | [Website Consolidation](../website-consolidation/README.md) | Planned separately from cleanup |

## Order of Operations

1. **Inventory and classify**
   - Tracked versus ignored
   - Runtime dependency versus documentation only
   - Active guide versus completed report
   - Reusable utility versus one-off script
2. **Preserve and index**
   - Move rather than delete
   - Add folder READMEs and documentation indexes
   - Keep changelogs and active roadmaps easy to find
3. **Repair references**
   - Update links, paths, commands, and descriptions immediately after moves
   - Validate local Markdown links
4. **Consolidate duplicates**
   - Merge completed TODO/future lists into ROADMAP
   - Archive obsolete testing/migration reports
   - Keep only one active source for each type of decision
5. **Review scripts and assets**
   - Move only proven one-off tools to archive
   - Validate active utilities after path changes
   - Leave runtime assets alone until every reference is known
6. **Then begin feature or route work**
   - Website consolidation
   - 3MF Reader rename
   - Full Smoothie migrations
   - Product feature development

## Dependency Rules

- Do not rename or move an app directory until its internal docs, scripts, assets, PWA manifest, and service worker are inventoried.
- Do not delete a historical document; move it to lowercase `docs/archive/` with a deprecation/status note if needed.
- Do not permanently delete any file from the workspace. Move tracked history to `archive/`, move local-only history to ignored `_archive/`, and move actual discards to Trash.
- Do not rename `labs-*` custom elements during repository cleanup.
- Do not move a runtime image until both text and runtime references are searched.
- Do not promote a utility to active status unless it runs successfully from its final location.
- Do not update runtime links to future routes until canonical routes and redirects are ready.

## Low-Hanging Fruit Already Identified

- Root Markdown and guide consolidation
- App-level doc categorization
- Broken README link repair
- Obsolete `test-health` archival
- Spooler utility split
- TODO-to-roadmap consolidation
- Public “Labs” terminology cleanup in documentation
- Global idea capture in [ROADMAP.md](../../../ROADMAP.md)

## High-Risk Work Deferred

- Moving `/3d/apps/*` or `/labs/*` runtime directories
- Service-worker scope changes
- PWA manifest identity changes
- CDN/DNS redirect configuration
- Renaming Smoothie `labs-*` custom elements
- Runtime asset deduplication without a complete reference map
- Portfolio repository edits

## Definition of Done for Cleanup

- [ ] Root contains only active entry points, runtime PWA assets, and repository configuration.
- [ ] Every active planning initiative has one outcome-named folder/index.
- [ ] Every app keeps README and ROADMAP discoverable; existing/versioned changelogs remain at the app root.
- [ ] Completed migration/testing reports live under an app's `docs/archive/`.
- [ ] Active supporting docs live under `docs/guides/`, `docs/planning/`, or `docs/reference/`.
- [ ] Reusable scripts live under `scripts/`; one-offs live under `scripts/archive/`.
- [ ] Every moved file's inbound references resolve.
- [ ] No app behavior or route is changed by cleanup alone.
- [ ] Tracked root logo exports remain until a separate explicit removal decision.

This plan is ready for review. Implementation is intentionally split into later low-risk commits.
