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
| Grabber parser/export capability | Complete | Migrate the public product after redirect infrastructure is ready |
| Grabber public rename | Complete | Continue with Stage 2 navigation |
| 3D-app return navigation | Ready | Bundle into the migration window |
| `/apps/` route migration | Blocked by redirect infrastructure | Confirm a real 301 provider before moving directories |
| Portfolio follow-up | External / blocked | Update after new routes are live |
| Posts for Pause domain | Urgent external decision | Preserve deep-link redirects or explicitly accept losing them |
| 3D Smoothie migration | Deferred | Reassess only after routes and app behavior are stable |
| `labs-*` internal rename | Deferred | Separate future Smoothie major-version project |

## Locked Decisions

These should not be reopened casually:

- Public name: **Grabber**.
- Canonical slug: `grabber`.
- Preserve `.gcode` compatibility, but do not imply that G-code has 3MF-level object fidelity.
- Preserve stable localStorage/IndexedDB keys, parser globals, folder names, and package names during the branding stage.
- Keep existing app slugs except for GCODER → `grabber`.
- Public copy should say **Apps**, **Productivity Apps**, or **Smoothie**, not “Labs Apps.”
- Keep the Smoothie v3 `labs-*` compatibility namespace unchanged.
- Do not move runtime directories until real 301 redirects are confirmed.
- Do not redirect legacy service-worker script URLs with 301 responses.
- Prefer moves over deletion. Tracked history goes to lowercase `archive/`; local-only history goes to ignored `_archive/` or macOS Trash.
- Keep docs, branding, public-path moves, and PWA/service-worker changes in separately reviewable commits.

## Execution Order

### 0. Preserve the Organized Baseline

**Status:** Complete

- [x] Add repository and app documentation entry points.
- [x] Add cross-project and app roadmaps.
- [x] Move tracked history into documented archive locations.
- [x] Move reusable scripts into `scripts/` and one-offs into `scripts/archive/`.
- [x] Consolidate local-only legacy storage under lowercase `_archive/`.
- [x] Verify the GCODER parser, 3MF hierarchy, profile modifications, and exports.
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
- [x] Existing `/3d/apps/gcoder/` route remains fully functional.

Release this stage independently so branding can roll back without moving routes.

### 2. Add Clear Return Navigation

- **Status:** Ready
- **Dependency:** Stage 1 is recommended so links use the final product name
- **Risk:** Low

Add visible **Home** and **All Apps** links to:

- [ ] Rotater
- [ ] Grabber
- [ ] Spooler

Destinations:

- Home: `https://mindcubby.com/`
- All Apps: `https://mindcubby.com/apps/`

Use the app's existing lightweight visual pattern. Do not bundle a full Smoothie redesign into this stage.

Verification:

- [ ] Desktop and mobile layouts do not overflow.
- [ ] Keyboard focus and accessible labels remain correct.
- [ ] Existing app controls and footers retain current behavior.
- [ ] Shared productivity-app navigation still points consistently.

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

### 4. Prepare Canonical App Routes

- **Status:** Blocked by Stage 3
- **Risk:** Medium; batch per app, not all at once

Final routes:

| Display Name | Canonical URL |
|---|---|
| Apps catalog | `/apps/` |
| Rotater | `/apps/rotater/` |
| Grabber | `/apps/grabber/` |
| Spooler | `/apps/spooler/` |
| Focus Timer | `/apps/timer/` |
| DailyNote | `/apps/note/` |
| Tracker | `/apps/tracker/` |
| Pad | `/apps/pad/` |
| Today List | `/apps/today-list/` |
| Posts for Pause | `/apps/postsforpause/` |

Move each complete app as a unit:

```text
3d/apps/rotater/      -> apps/rotater/
3d/apps/gcoder/       -> apps/grabber/
3d/apps/spooler/      -> apps/spooler/
labs/timer/           -> apps/timer/
labs/note/            -> apps/note/
labs/tracker/         -> apps/tracker/
labs/pad/             -> apps/pad/
labs/today-list/      -> apps/today-list/
labs/postsforpause/   -> apps/postsforpause/
```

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

Public redirect matrix:

| Legacy Prefix | Canonical Prefix |
|---|---|
| `/3d/apps/rotater/` | `/apps/rotater/` |
| `/3d/apps/gcoder/` | `/apps/grabber/` |
| `/3d/apps/spooler/` | `/apps/spooler/` |
| `/labs/timer/` | `/apps/timer/` |
| `/labs/note/` | `/apps/note/` |
| `/labs/tracker/` | `/apps/tracker/` |
| `/labs/pad/` | `/apps/pad/` |
| `/labs/today-list/` | `/apps/today-list/` |
| `/labs/postsforpause/` | `/apps/postsforpause/` |
| `/labs/` and `/labs/index.html` | `/apps/` |
| `/3d/` and `/3d/apps/` | `/apps/#3d-apps` |
| `/labs/home/` | `/apps/` |
| `/labs/design-system/*` and `/labs/smoothie/*` | `/smoothie/*` |

Requirements:

- [ ] Preserve query strings and child paths.
- [ ] Canonicalize slash and `index.html` variants.
- [ ] Use 301 for public routes.
- [ ] Preserve static redirect pages as a fallback.
- [ ] Never redirect legacy `sw.js` URLs through 301.
- [ ] Keep each old worker URL as a 200 response long enough to retire its old scope.
- [ ] Have retirement workers delete only their own app's cache family.
- [ ] Preserve same-origin storage keys and verify restoration.

Known worker exceptions include `/labs/sw.js`, `/labs/note/sw.js`, and `/labs/tracker/sw.js`; audit for others before release.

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

**Status:** Urgent external decision

Choose and record one option:

- [ ] **Preserve old links:** renew temporarily and replace root-only forwarding with catch-all deep-link 301s to the currently live MindCubby path; switch directly to `/apps/postsforpause/` only after that route is live.
- [ ] **Let it expire:** confirm this is an accepted loss of old root and deep links, remove advertising for the domain, and preserve tracked source in archive storage.

Do not archive or remove the external hosting folder while it still serves live 200 responses.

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

When priorities change, add the next decision to [ROADMAP.md](../ROADMAP.md), not as a new competing planning document.
