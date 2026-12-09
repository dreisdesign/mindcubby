# MindCubby Master Plan

**One active plan. Work from top to bottom.**

Use this file to decide what to do next, what is blocked, and what is complete. Product-specific ideas still belong in each app's `ROADMAP.md`; completed releases belong in its `CHANGELOG.md`.

## How to Use This Plan

1. Start with the first unchecked item in the **Execution Order**.
2. Complete prerequisite and verification checkboxes before moving to the next numbered stage.
3. Update this plan in the same commit as a completed stage.
4. Create a separate focused spec only when a stage becomes too risky or detailed to review here.
5. Never treat [archived planning detail](../archive/planning/README.md) as current guidance.

## Current Status

| Area | Status | Next Decision |
|---|---|---|
| Repository organization | Complete for the current scope | Maintain the conventions below; do not reopen cleanup without a concrete problem |
| Grabber 3MF parser/export capability | Complete | Continue route consolidation after redirect infrastructure is ready |
| Grabber public rename and scoped route move | Complete | Keep the compatibility page; route consolidation remains blocked |
| Grabber multi-file settings comparison | Needs design | Define normalization and comparison UX in the app roadmap; keep it separate from route migration |
| 3D-app return navigation | Complete | Continue with redirect infrastructure |
| `/apps/` route migration | Blocked by redirect infrastructure | Confirm a real 301 provider before moving directories |
| Portfolio follow-up | External / blocked | Update after new routes are live |
| Posts for Pause domain | Expired | Old-domain links are no longer guaranteed; preserve canonical MindCubby content |
| 3D Smoothie migration | Deferred | Reassess only after routes and app behavior are stable |
| `labs-*` internal rename | Deferred | Separate future Smoothie major-version project |

## Locked Decisions

These should not be reopened casually:

- Public name: **Grabber**.
- Canonical slug: `grabber`.
- Grabber accepts structured 3MF projects only; standalone toolpath exports cannot establish absence of object-level overrides or source relationships.
- Preserve stable localStorage/IndexedDB keys, parser globals, folder names, and package names during the branding stage.
- Keep existing app slugs except for GCODER → `grabber`.
- The public GCODER → Grabber rename is complete. Remaining `gcoder` paths and technical identifiers are compatibility details, not an incomplete public rename.
- Public copy should say **Apps**, **Productivity Apps**, or **Smoothie**, not “Labs Apps.”
- Keep the Smoothie v3 `labs-*` compatibility namespace unchanged.
- Do not move other runtime directories until real 301 redirects are confirmed.
- The Grabber-only move to `/3d/apps/grabber/` is an explicit exception using a browser compatibility page; it does not claim to provide an HTTP 301.
- Do not redirect legacy service-worker script URLs with 301 responses.
- Use [the site map and routing reference](../reference/site-routing.md) as the single source for current, target, redirect, and technical paths.
- Prefer moves over deletion. Tracked history goes to lowercase `archive/`; local-only history goes to ignored `_archive/` or macOS Trash.
- Keep docs, branding, public-path moves, and PWA/service-worker changes in separately reviewable commits.
- Keep feature work, including Grabber multi-file comparison, in a separate reviewed release from the Grabber route migration.

## Execution Order

### 0. Preserve the Organized Baseline

**Status:** Complete

- [x] Add repository and app documentation entry points.
- [x] Add cross-project and app roadmaps.
- [x] Move tracked history into documented archive locations.
- [x] Move reusable scripts into `scripts/` and one-offs into `scripts/archive/`.
- [x] Consolidate local-only legacy storage under lowercase `_archive/`.
- [x] Verify the 3MF parser, hierarchy, profile modifications, and exports.
- [x] Consolidate planning into this single active master plan.

Maintain, rather than re-plan:

- Root docs stay limited to durable entry points and configuration.
- `docs/ROADMAP.md` stores unsized ideas and dependencies.
- App `ROADMAP.md` files store incomplete app-specific work.
- App `CHANGELOG.md` files record completed work.
- Do not create another cross-project planning folder unless this file is explicitly replaced.

### 1. Rename GCODER to Grabber at the Existing Route

- **Status:** Complete
- **Dependency:** None
- **Risk:** Low; public copy only when implemented as specified

At the current `/3d/apps/gcoder/` route, update:

- [x] Browser title, page heading, metadata, manifest, and Apple shortcut label.
- [x] Homepage and `/apps/` cards, descriptions, alt text, and logo references.
- [x] Status/error copy, Markdown attribution, and exported ZIP naming.
- [x] Active README, privacy, changelog, package description, and root references.

Do not rename during this stage:

- Source folder or public route.
- `g-coder_*` storage keys.
- Parser functions or `GCODERPrintGuide`.
- Asset paths or parser/schema identifiers.

Verification:

- [x] Representative 3MF output is unchanged except intentional product-name text.
- [x] Existing localStorage sessions restore.
- [x] JSON, CSV, Markdown, and ZIP exports work with stable parser behavior.
- [x] Parser tests pass.
- [x] Phone-width and table overflow checks pass.
- [x] The former `/3d/apps/gcoder/` route forwards to the later `/3d/apps/grabber/` location without breaking existing links.

Release this stage independently so branding can roll back without moving routes.

### 2. Add Clear Return Navigation

- **Status:** Complete
- **Dependency:** Stage 1 is recommended so links use the final product name
- **Risk:** Low

Add visible **Home** and **All Apps** links to:

- [x] Rotater
- [x] Grabber
- [x] Spooler

Destinations:

- Home: `https://mindcubby.com/`
- All Apps: `https://mindcubby.com/apps/`

Use one lightweight global-navigation pattern without bundling a Smoothie migration:

- A distinct **3×3 app-launcher icon** overlays a native browser `<select>`.
- The launcher groups the three 3D apps together:
  - Rotater
  - Grabber
  - Spooler
  - All Apps
- Use current live app routes during this stage; do not point at future `/apps/[slug]/` routes before they exist.
- Mark the current app in the selected option with a visible “Current” label.
- Keep MindCubby Home available in the launcher.
- Keep the gear for settings/preferences only.
- Keep the question-mark/info control for app help, About, Contact, and social links.
- Do not place Contact or social links in the primary app-switching launcher.
- In a later shared-navigation pass, give Productivity Apps their own 3×3 app-launcher trigger outside the gear/settings modal rather than nesting app navigation inside Settings.

Verification:

- [x] Desktop and mobile layouts do not overflow.
- [x] Native keyboard behavior and accessible labels work.
- [x] Existing app controls and footers retain current behavior.
- [x] Productivity-app navigation remains unchanged.

### 3. Confirm the Hosting Redirect Layer

- **Status:** Blocked — stop/go gate
- **Dependency:** None
- **Risk:** High if skipped

GitHub Pages cannot create repository-configured `_redirects` rules that emit real HTTP 301 responses.

- [ ] Confirm the DNS/CDN/hosting provider.
- [ ] Confirm it can issue configurable 301 responses.
- [ ] Prove one reversible test route returns 301 and preserves query strings.
- [ ] Confirm worker-script exclusions can be expressed.

**Stop:** If only meta refresh, JavaScript redirects, or 200 responses are available.
**Go:** Proceed only after a reversible 301 test passes.

If required, provision a static hosting/edge provider with redirect rules before changing public directories.

Grabber's `/3d/apps/gcoder/` compatibility page is already live as a limited, GitHub Pages-friendly exception. It does not satisfy the 301 requirement for later catalog-wide moves.

### 4. Prepare Canonical App Routes

- **Status:** Blocked by Stage 3
- **Risk:** Medium; batch per app, not all at once

Move each complete app according to the current-to-canonical route matrix in [the site map and routing reference](../reference/site-routing.md). That document owns the exact source folders, public paths, deep-page mappings, and PWA routes.

For Grabber, move `3d/apps/grabber/` to `apps/grabber/` once this gate is cleared. The earlier `/3d/apps/gcoder/` → `/3d/apps/grabber/` rename used a compatibility page and remains a client-side redirect, not a true 301. Stable parser, package, asset, and storage identifiers do not need to change merely to complete the route consolidation.

Before each move, audit that app's:

- [ ] Relative and root-relative asset paths.
- [ ] Canonical, Open Graph, Twitter, repository, and share URLs.
- [ ] Manifest `id`, `start_url`, `scope`, icons, and labels.
- [ ] Service-worker registration, scope, and precache paths.
- [ ] README commands and generated download/export names.
- [ ] Existing cache and persisted-data behavior.

Commit and deploy one app at a time when practical. Keep the catalog at `apps/index.html`.

### 5. Configure Redirects and Retire Legacy Workers

- **Status:** Blocked by Stage 3 and the associated Stage 4 app move
- **Risk:** High

Use the complete redirect matrix and worker exclusions in [the site map and routing reference](../reference/site-routing.md). The route reference must be updated in the same commit as any rule change.

Requirements:

- [ ] Preserve query strings and child paths.
- [ ] Canonicalize slash and `index.html` variants.
- [ ] Use 301 for public routes.
- [ ] Preserve static redirect pages as a fallback.
- [ ] Never redirect legacy `sw.js` URLs through 301.
- [ ] Keep each old worker URL as a 200 response long enough to retire its old scope.
- [ ] Have retirement workers delete only their own app's cache family.
- [ ] Preserve same-origin storage keys and verify restoration.

Known worker exceptions are maintained in the routing reference; audit for others before release.

### 6. Switch Canonical References

- **Status:** Blocked by Stage 4
- **Risk:** Medium

- [ ] Homepage and `/apps/` cards use canonical routes.
- [ ] Visible productivity-app category copy no longer says “Labs Apps.”
- [ ] Shared app selector and footers use canonical routes.
- [ ] PWA metadata, repository links, README links, and share URLs use canonical routes.
- [ ] No active internal link retains an old app prefix after its migration.
- [ ] Legacy paths remain only in redirect config, retirement code, compatibility docs, or tests.
- [ ] Portfolio and external consumers are updated only after destinations return 200.

### 7. Validate the Migration

- **Status:** Blocked by Stages 4–6
- **Risk:** Required release gate

- [ ] Every legacy public route returns 301.
- [ ] Every canonical route returns 200.
- [ ] Old worker scripts intentionally remain 200 during retirement.
- [ ] Query strings, deep links, and Posts for Pause child pages survive.
- [ ] All assets and icons resolve from moved folders.
- [ ] Fresh-install and cache-warmed PWA paths pass.
- [ ] Existing installed shortcuts continue to update and navigate correctly.
- [ ] Existing local user data restores.
- [ ] All tests and app-specific smoke checks pass.
- [ ] Mobile and desktop navigation pass.
- [ ] A rollback procedure is ready for each route batch.

Rollback order: disable the redirect, revert that app's move/references, restore its worker response, then verify the original route. Do not rewrite user storage when keys stayed unchanged.

### 8. Resolve External Dependencies

#### Posts for Pause Domain

**Status:** Resolved — domain expired

- [x] The old domain is no longer a reliable navigation or redirect surface.
- [x] Remove remaining active advertising or references to `postsforpause.com`.
- [ ] Preserve the canonical Posts for Pause content under MindCubby and continue the later route migration.

Old-domain URLs should no longer be promised. If the separate hosting folder is retired later, preserve tracked material in archive storage first; do not permanently delete it.

#### Portfolio

**Status:** Blocked until canonical routes are live

In the separate portfolio repository:

- [ ] Update navigation to MindCubby Home and `/apps/`.
- [ ] Update Rotater, Grabber, Spooler, and productivity app links.
- [ ] Rename portfolio “G-coder” wording to **Grabber** only after the public rename ships.
- [ ] Update Smoothie to `/smoothie/`.
- [ ] Verify outbound links after deployment.

MindCubby can be declared complete separately; do not mark external portfolio work complete from this repository.

## Deferred Work

Do not combine these with the route migration:

- Full Smoothie component migration for Rotater, Spooler, and Grabber.
- `labs-*` to `smoothie-*` web-component API migration.
- Expanded product-card detail experiences.
- Broad runtime asset deduplication without a complete reference/hosting audit.
- New app features already tracked in individual app roadmaps.
- Grabber multi-file settings comparison, including matching, unsupported/missing values, and comparison export behavior. Track design and implementation detail in the [Grabber roadmap](../../3d/apps/grabber/ROADMAP.md), and release independently from the public-route migration.

When priorities change, add the next decision to [ROADMAP.md](../ROADMAP.md), not as a new competing planning document.
