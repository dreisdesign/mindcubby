# Site Map & Routing Reference

**Domain:** `https://mindcubby.com/`
**Purpose:** One repository-owned inventory of current public routes, planned canonical routes, legacy redirects, external routes, and technical exceptions.

This document owns path facts. [The Master Plan](../planning/README.md) owns implementation order, blockers, decisions, and completion status.

## Status Legend

| Status | Meaning |
|---|---|
| **Live** | Currently served as a normal page |
| **Live catalog** | Currently serves an app index/catalog |
| **Redirect stub** | Currently returns a page that performs a client-side redirect; not a true HTTP 301 |
| **Planned canonical** | Final route after the redirect infrastructure gate is cleared |
| **Planned redirect** | Intended legacy route; do not rely on it as live until verified |
| **External dependency** | Requires a separate domain or repository |
| **Technical exception** | PWA/worker/manifest route that must not be treated like a normal page |

## Current Public Route Map

### Main Site and Catalogs

| Current route | Source | Status | Final treatment |
|---|---|---|---|
| `/` | `index.html` | **Live** | Remains canonical |
| `/apps/` | `apps/index.html` | **Live catalog** | Remains canonical |
| `/3d/` | `3d/index.html` | **Redirect stub** | Redirect to `/apps/#3d-apps` |
| `/3d/apps/` | `3d/apps/index.html` | **Redirect stub** | Redirect to `/apps/#3d-apps` |
| `/labs/` | `labs/index.html` | **Live catalog** | Eventually redirect to `/apps/`; keep as legacy until migration |
| `/smoothie/` | `smoothie/index.html` | **Live catalog** | Remains canonical for the design-system hub |

### 3D Apps

| Current route | Source | Status | Planned canonical route |
|---|---|---|---|
| `/3d/apps/rotater/` | `3d/apps/rotater/` | **Live** | `/apps/rotater/` |
| `/3d/apps/grabber/` | `3d/apps/grabber/` | **Live — public name: Grabber** | `/apps/grabber/` |
| `/3d/apps/spooler/` | `3d/apps/spooler/` | **Live** | `/apps/spooler/` |

The current Grabber route is `/3d/apps/grabber/`. Technical identifiers such as `gcoder.webmanifest`, `gcoder` asset filenames, the package name, and the `g-coder_*` storage keys remain stable. `/3d/apps/gcoder/` is a client-side compatibility route.

### Productivity and Editorial Apps

| Current route | Source | Status | Planned canonical route |
|---|---|---|---|
| `/labs/timer/` | `labs/timer/` | **Live** | `/apps/timer/` |
| `/labs/note/` | `labs/note/` | **Live** | `/apps/note/` |
| `/labs/tracker/` | `labs/tracker/` | **Live** | `/apps/tracker/` |
| `/labs/pad/` | `labs/pad/` | **Live** | `/apps/pad/` |
| `/labs/today-list/` | `labs/today-list/` | **Live** | `/apps/today-list/` |
| `/labs/postsforpause/` | `labs/postsforpause/` | **Live** | `/apps/postsforpause/` |

The public category should be **Productivity Apps** or **Apps**. “Labs” remains a legacy path/internal namespace until migration.

## Final Canonical Product Routes

These are the intended post-migration canonical routes. They are not all live yet.

| Product | Canonical route |
|---|---|
| MindCubby home | `/` |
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
| Smoothie Design System | `/smoothie/` |

## Current Client Compatibility Routes

GitHub Pages cannot make these repository-owned pages return a 301. They provide browser forwarding while the true redirect layer remains unavailable.

| Compatibility route | Destination |
|---|---|
| `/3d/apps/gcoder/` | `/3d/apps/grabber/` |
| `/3d/apps/gcoder/index.html` | `/3d/apps/grabber/` |

The `/3d/apps/gcoder/` page preserves the query string and fragment when JavaScript is available, declares the new route as canonical, and asks crawlers not to index the compatibility page.

## Planned Legacy Redirect Matrix

Public redirects must be true **HTTP 301** responses at the hosting layer. Query strings and child paths must survive unless a service-worker exception applies.

| Legacy route or prefix | Final route or prefix |
|---|---|
| `/3d/` | `/apps/#3d-apps` |
| `/3d/index.html` | `/apps/#3d-apps` |
| `/3d/apps/` | `/apps/#3d-apps` |
| `/3d/apps/index.html` | `/apps/#3d-apps` |
| `/3d/apps/rotater/*` | `/apps/rotater/*` |
| `/3d/apps/gcoder/*` | `/apps/grabber/*` |
| `/3d/apps/grabber/*` | `/apps/grabber/*` |
| `/3d/apps/spooler/*` | `/apps/spooler/*` |
| `/labs/` | `/apps/` |
| `/labs/index.html` | `/apps/` |
| `/labs/timer/*` | `/apps/timer/*` |
| `/labs/note/*` | `/apps/note/*` |
| `/labs/tracker/*` | `/apps/tracker/*` |
| `/labs/pad/*` | `/apps/pad/*` |
| `/labs/today-list/*` | `/apps/today-list/*` |
| `/labs/postsforpause/*` | `/apps/postsforpause/*` |
| `/labs/home/` | `/apps/` |
| `/labs/design-system/*` | `/smoothie/*` |
| `/labs/smoothie/*` | `/smoothie/*` |

Do not use a blanket `/labs/*` redirect. `/labs/` also contains technical worker, icon, documentation, and archive paths.

### Path Normalization

- Missing slash and trailing-slash variants should converge on the trailing-slash canonical route.
- `index.html` variants should converge on the directory route.
- Preserve query strings.
- Preserve child files for app assets and Posts for Pause deep links.
- Keep static redirect pages as browser-navigation fallbacks, but they do not satisfy the 301 requirement.

## Posts for Pause Deep Routes

These content files currently live under `/labs/postsforpause/` and should map one-for-one under `/apps/postsforpause/`.

| Current path | Planned path |
|---|---|
| `/labs/postsforpause/` | `/apps/postsforpause/` |
| `/labs/postsforpause/all.html` | `/apps/postsforpause/all.html` |
| `/labs/postsforpause/a-better-future-starts-now.html` | `/apps/postsforpause/a-better-future-starts-now.html` |
| `/labs/postsforpause/a-better-present-starts-here.html` | `/apps/postsforpause/a-better-present-starts-here.html` |
| `/labs/postsforpause/all-thoughts-come-and-go.html` | `/apps/postsforpause/all-thoughts-come-and-go.html` |
| `/labs/postsforpause/awareness-of-fear.html` | `/apps/postsforpause/awareness-of-fear.html` |
| `/labs/postsforpause/be-here-now.html` | `/apps/postsforpause/be-here-now.html` |
| `/labs/postsforpause/check-less-reduce-stress.html` | `/apps/postsforpause/check-less-reduce-stress.html` |
| `/labs/postsforpause/dont-take-youself-too-seriously.html` | `/apps/postsforpause/dont-take-youself-too-seriously.html` |
| `/labs/postsforpause/embrace-reality.html` | `/apps/postsforpause/embrace-reality.html` |
| `/labs/postsforpause/just-be-kind.html` | `/apps/postsforpause/just-be-kind.html` |
| `/labs/postsforpause/loosen-up.html` | `/apps/postsforpause/loosen-up.html` |
| `/labs/postsforpause/one-thing-at-a-time.html` | `/apps/postsforpause/one-thing-at-a-time.html` |
| `/labs/postsforpause/pause-and-feel-freedom.html` | `/apps/postsforpause/pause-and-feel-freedom.html` |
| `/labs/postsforpause/pause-breathe-relax.html` | `/apps/postsforpause/pause-breathe-relax.html` |
| `/labs/postsforpause/pause-inhale-exhale-resume.html` | `/apps/postsforpause/pause-inhale-exhale-resume.html` |
| `/labs/postsforpause/see-for-yourself.html` | `/apps/postsforpause/see-for-yourself.html` |
| `/labs/postsforpause/stress-is-temporary.html` | `/apps/postsforpause/stress-is-temporary.html` |
| `/labs/postsforpause/when-in-doubt-just-wait.html` | `/apps/postsforpause/when-in-doubt-just-wait.html` |
| `/labs/postsforpause/when-in-doubt-seek-calm.html` | `/apps/postsforpause/when-in-doubt-seek-calm.html` |
| `/labs/postsforpause/when-in-doubt-slow-down.html` | `/apps/postsforpause/when-in-doubt-slow-down.html` |

`/labs/postsforpause/404.html` is a 404 document and is not a public content page.

## Smoothie Route Map

Smoothie remains canonical at `/smoothie/`. Its public documentation routes are:

### Hubs

| Route | Purpose |
|---|---|
| `/smoothie/` | Design-system hub |
| `/smoothie/tokens/` | Token hub |
| `/smoothie/foundations/` | Foundation hub |
| `/smoothie/components/` | Component hub |
| `/smoothie/patterns/` | Pattern hub |
| `/smoothie/templates/` | Template implementation guide |
| `/smoothie/theme-appearance-guide/` | Theme and appearance implementation guide |

### Tokens

- `/smoothie/tokens/colors/`
- `/smoothie/tokens/radius/`
- `/smoothie/tokens/spacing/`
- `/smoothie/tokens/typography/`

### Foundations

- `/smoothie/foundations/container/`
- `/smoothie/foundations/icons/`
- `/smoothie/foundations/layouts/`
- `/smoothie/foundations/layouts/footer-layout/`
- `/smoothie/foundations/layouts/page-layout/`
- `/smoothie/foundations/layouts/row-layout/`

### Components

- `/smoothie/components/badge/`
- `/smoothie/components/button/`
- `/smoothie/components/card/`
- `/smoothie/components/checkbox/`
- `/smoothie/components/details/`
- `/smoothie/components/dropdown/`
- `/smoothie/components/expandable-card/`
- `/smoothie/components/footer/`
- `/smoothie/components/header/`
- `/smoothie/components/input/`
- `/smoothie/components/list-item/`
- `/smoothie/components/metric-card/`
- `/smoothie/components/overlay/`
- `/smoothie/components/toast/`

### Patterns

- `/smoothie/patterns/appearance-controls/`
- `/smoothie/patterns/button-patterns/`
- `/smoothie/patterns/buttons/`
- `/smoothie/patterns/cards/`
- `/smoothie/patterns/footer-with-settings/`
- `/smoothie/patterns/footer/`
- `/smoothie/patterns/form-patterns/`
- `/smoothie/patterns/implementation-guide/`
- `/smoothie/patterns/modal-dialog/`
- `/smoothie/patterns/modal/`
- `/smoothie/patterns/row-layout/`
- `/smoothie/patterns/settings-modal/`
- `/smoothie/patterns/task-list/`
- `/smoothie/patterns/theme-selector/`
- `/smoothie/patterns/toast-undo/`
- `/smoothie/patterns/toast/`
- `/smoothie/patterns/top-nav/`

## PWA and Technical Routes

These files are routes, but they are not app pages and should not be included as standalone entries in an SEO sitemap.

### Site Manifest

| Current route | Final route | Treatment |
|---|---|---|
| `/site.webmanifest` | `/site.webmanifest` | Keep at site root |

### Current App Manifests

| Current manifest | Planned manifest after app move |
|---|---|
| `/3d/apps/rotater/manifest.json` | `/apps/rotater/manifest.json` |
| `/3d/apps/grabber/gcoder.webmanifest` | `/apps/grabber/gcoder.webmanifest` |
| `/3d/apps/spooler/manifest.json` | `/apps/spooler/manifest.json` |
| `/labs/timer/manifest.json` | `/apps/timer/manifest.json` |
| `/labs/note/manifest.json` | `/apps/note/manifest.json` |
| `/labs/pad/manifest.json` | `/apps/pad/manifest.json` |
| `/labs/postsforpause/site.webmanifest` | `/apps/postsforpause/site.webmanifest` |
| `/labs/manifest.json` | Retire or migrate deliberately with the legacy Labs catalog |

No repository-owned manifest is currently present for Tracker or Today List.

Each moved manifest must be audited for `start_url`, `scope`, icons, app name, and stable identity. Changing its route and changing PWA/service-worker behavior are separate reviewed decisions.

### Service-Worker Exceptions

Do **not** send these script requests through a 301. Keep them as successful JavaScript responses during retirement:

| Current worker URL | Required migration treatment |
|---|---|
| `/labs/sw.js` | Serve a retirement worker that redirects legacy catalog navigations and deletes only its own cache family |
| `/labs/note/sw.js` | Serve a retirement worker for the old DailyNote scope |
| `/labs/tracker/sw.js` | Serve a retirement worker for the old Tracker scope |

Any additional worker discovered during the pre-move audit must receive the same exception and retirement behavior.

## External Hosts and Domain Dependency

Verified on 2026-12-05:

| External route | Current behavior | Required treatment |
|---|---|---|
| `https://dreisdesign.github.io/mindcubby/*` | 301 to the matching `https://mindcubby.com/*` path | Keep `mindcubby.com` as canonical; retain the GitHub Pages origin redirect while the CNAME is active |
| `https://postsforpause.com/` | Historically forwarded to MindCubby; domain expired December 2026 | Do not rely on this origin; preserve the canonical MindCubby route only |
| `https://postsforpause.com/<deep-path>` | No longer a reliable external route | Old-domain links may fail; do not advertise or promise them |

The canonical source remains `/labs/postsforpause/` until its planned move to `/apps/postsforpause/`.

## App Return Navigation

All apps should eventually expose clear routes to:

- **Home** → `/`
- **All Apps** → `/apps/`

Rotater, Grabber, and Spooler now provide this MVP navigation at their current routes. This is navigation standardization, not a route move.

Recommended shared pattern:

- 3×3 launcher icon → native browser selector grouped into 3D Apps and MindCubby
- 3D Apps group → Rotater, Grabber, and Spooler, with the current app identified
- MindCubby group → All Apps and Home
- Settings gear → app preferences only
- Help/info icon → About, instructions, Contact, and social links
- Current app shown as an active/`aria-current` item rather than omitted from the launcher

Keep Contact and social destinations outside the app-switching menu so navigation, settings, and informational links remain distinct.

## SEO Sitemap Guidance

This Markdown document is an internal routing reference, not a search-engine sitemap.

If a root `sitemap.xml` is added later:

- Include canonical, indexable **200** pages only.
- Omit legacy redirects, client redirect stubs, PWA manifests, service workers, assets, archives, and development/source paths.
- Add Posts for Pause content pages only after their canonical `/apps/postsforpause/` URLs are live.
- Add Smoothie documentation pages only if public indexing is intended.
- Use the `https://mindcubby.com/` origin and update the XML in the same release as any route change.
- Add or update `robots.txt` only as part of a reviewed publishing change.

## Maintenance Rules

1. Update this file in the same commit as any public route addition, move, rename, or redirect.
2. Keep task status in the [Master Plan](../planning/README.md); do not turn this reference into a checklist.
3. Do not list `docs/`, app documentation, archives, scripts, source libraries, or runtime assets as public app pages.
4. Verify route files, PWA scopes, worker exceptions, and external redirects before marking a route migration complete.
