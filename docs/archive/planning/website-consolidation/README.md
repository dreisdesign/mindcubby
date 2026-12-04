# Website Consolidation — Completion & URL Migration Plan

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

- **Status:** Active single source of truth for the website-consolidation workstream; planning only — no implementation changes
- **Scope:** Complete the MindCubby URL/product-name migration, redirects, 3D-app return navigation, and public terminology cleanup
- **Primary change:** Rename **GCODER** to **3MF Reader**, then migrate all live app destinations to `mindcubby.com/apps/[appname]`.

> [!IMPORTANT]
> The earlier numbered website-update documents in the local `_archive/` folder are historical context and are deprecated. This plan is the only document to use for current website-consolidation decisions, status, or implementation.

## Workstream Documents

This document owns the global status, scope boundaries, canonical URL list, rollout order, and definition of done. The detailed working specifications are:

| Bucket | Working Document | Status |
|---|---|---|
| GCODER → 3MF Reader rename | [3MF Reader Rename](./3mf-reader-rename.md) | Planning |
| Canonical URLs, 301s, PWA, and service workers | [URL Migration](./url-migration.md) | Planning |
| Home links, shared navigation, and footers | [Navigation & Footer](./navigation-and-footer.md) | Planning |
| Public “Labs” terminology and Smoothie compatibility | [Smoothie Terminology](./smoothie-terminology.md) | Planning |
| Portfolio-site follow-up | [Portfolio Follow-up](./portfolio-follow-up.md) | External/unverified |

When a decision changes, update this overview and the affected bucket document in the same commit.

## 1. Goals

1. Rename the GCODER product safely without breaking parsing, exports, saved browser data, or existing bookmarks.
2. Move every public app under one canonical `/apps/` URL family.
3. Preserve existing bookmarks, installed-app behavior, shared links, and search-engine authority with permanent redirects.
4. Keep application logic unchanged during the migration except where the requested product rename or route compatibility requires a deliberate adjustment.
5. Finish with one canonical URL per app and no active internal links to `/labs/...` or `/3d/apps/...`.
6. Add direct MindCubby Home and All Apps navigation to the three 3D tools so the final routes do not strand users.
7. Remove “Labs” from public app-facing terminology without renaming Smoothie's internal compatibility namespace during this workstream.

## 1.1 Verified Workstream Status

The earlier plans are no longer a reliable status tracker. The repository audit found:

| Workstream | Current Status | Workstream Treatment |
|---|---|---|
| Responsive appearance controls | Complete | Three-dot mobile state, icon-only intermediate state, and full-label wide state are implemented |
| Product card `primary` / `secondary` / `description` support | Complete | The component and active app cards use the new slots |
| Homepage and `/apps/` preview rollout | Complete | The 3D and productivity app cards have preview assets |
| 3D page handling | Complete as currently implemented | `/3d/` and `/3d/apps/` already route users toward `/apps/#3d-apps`; final redirects still need migration validation |
| GCODER / 3MF functionality | Complete | Exact 3MF hierarchy parsing and exports are implemented |
| GCODER → 3MF Reader public rename | Remaining | Step 1 of this plan |
| App URL migration and 301 redirects | Remaining | Primary remaining implementation stream |
| 3D-app Home / All Apps return navigation | Remaining | Include in this plan because the three 3D tools do not currently provide it |
| Shared modular navigation on productivity apps | Mostly complete | Existing Smoothie footers/app selectors remain; update their destinations during migration |
| Portfolio navigation, About, and case-study links | External / unverified | Track in the separate portfolio repository; this MindCubby plan cannot verify or implement it |
| `postsforpause.com` expiry and deep-path redirects | Urgent external decision | Root redirects, but deep pages still serve duplicate 200 content from the external `danrtzaq/postsforpause.com` folder |
| Full Smoothie migration for 3D apps | Deferred | The earlier plans explicitly describe this as long-term |
| Expanded app-card detail views | Deferred | Wait-and-see future work, not a completion gate |

**Conclusion:** The URL migration is the final core MindCubby implementation stream, but it is not the only remaining checkbox if the historical cross-site scope is read literally. This plan resolves that ambiguity by including 3D-app return navigation in the migration, deferring full 3D Smoothie conversion, and tracking portfolio changes as a separate-repository dependency. The preceding [Repository Organization](../repository-organization/README.md) work is a prerequisite cleanup, not a competing product workstream.

## 2. Locked Decisions

### 2.1 Public Product Rename

- New public name: **3MF Reader**
- New canonical slug: `3mf-reader`
- New canonical URL: `https://mindcubby.com/apps/3mf-reader/`
- G-code input remains supported for compatibility. Its incomplete object-level fidelity remains clearly disclosed.
- No parser behavior, supported 3MF layouts, or output fields are removed as part of the rename.

### 2.2 Low-Risk Slug Policy

To avoid unrelated URL renames, existing app slugs remain unchanged except for GCODER:

- `timer` remains the URL slug for Focus Timer.
- `note` remains the URL slug for DailyNote.
- `today-list` remains unchanged.
- `postsforpause` remains unchanged.
- `rotater`, `spooler`, `tracker`, and `pad` remain unchanged.

Any future normalization such as `/apps/focus-timer/`, `/apps/daily-note/`, or `/apps/posts-for-pause/` is a separate project and is not part of this migration.

### 2.3 Stable Technical Identifiers

The Step 1 rename must keep current internal identifiers stable until the URL move is complete:

- Existing folders and asset filenames during Step 1
- Existing `g-coder_*` localStorage keys
- Existing internal parser globals and JavaScript function names
- Existing persisted data schema and parser version behavior
- Existing app-specific cache names until a deliberate cache migration is deployed
- Existing `labs-*` custom-element tags, filenames, imports, classes, cache prefixes, and selector/portal identifiers

User-facing branding, generated text, export labels, and metadata should use **3MF Reader**. Technical identifiers may continue to contain `gcoder` when changing them would create risk without improving the user experience.

### 2.4 “Labs” to “Smoothie” Terminology Policy

Use **Smoothie** or neutral app terminology for public-facing descriptions:

- Replace the visible **Labs Apps** section label with a non-legacy label such as **Productivity Apps** or simply **Apps**.
- Update active public copy and navigation to avoid presenting “Labs” as the product/site category.
- Keep the Smoothie design system name visible where that system is actually being described.

Do **not** bulk-rename the internal Smoothie component namespace during website consolidation:

- There are 44 registered `labs-*` custom elements plus hundreds of internal references.
- A tag rename is a public web-component API change, not a cosmetic text replacement.
- Files, imports, DOM queries, shadow-root markup, component classes, examples, and app integrations all depend on the current names.
- Renaming in place would risk custom elements not registering, duplicate registrations, broken event/query selectors, stale imports, and cached-page mismatches.

Treat `labs-*` as a compatibility namespace in v3. Keep it unchanged while the public URLs and copy stop using “Labs.” If the namespace is retired later, plan a separate Smoothie major-version migration that adds `smoothie-*` aliases first, migrates consumers gradually, and removes legacy aliases only after a compatibility window.

### 2.5 Recommended Scope Boundary

For a low-risk finish, website-consolidation completion is scoped to the MindCubby repository:

- 3MF Reader rename
- Canonical `/apps/` routes for all nine apps
- 301 redirects and legacy-path retirement
- PWA/service-worker migration
- Internal links, metadata, documentation, and 3D-app Home/All Apps navigation

The full Smoothie conversion of the 3D apps, an internal `labs-*` API rename, portfolio-site edits, and additional app-card detail patterns are explicitly separate follow-up work.

## 3. Final Canonical URLs

These are the complete final public routes for this migration.

| Display Name | Final URL |
|---|---|
| Apps catalog | `https://mindcubby.com/apps/` |
| Rotater | `https://mindcubby.com/apps/rotater/` |
| 3MF Reader | `https://mindcubby.com/apps/3mf-reader/` |
| Spooler | `https://mindcubby.com/apps/spooler/` |
| Focus Timer | `https://mindcubby.com/apps/timer/` |
| DailyNote | `https://mindcubby.com/apps/note/` |
| Tracker | `https://mindcubby.com/apps/tracker/` |
| Pad | `https://mindcubby.com/apps/pad/` |
| Today List | `https://mindcubby.com/apps/today-list/` |
| Posts for Pause | `https://mindcubby.com/apps/postsforpause/` |

## 4. Legacy URL Redirect Matrix

Trailing-slash and `index.html` variants should resolve to the same canonical destination. Query strings must be preserved. Child paths for app assets and Posts for Pause pages must map to the corresponding path at the new prefix, except for the service-worker script exclusions in Section 4.2.

| Legacy URL | Final URL |
|---|---|
| `/3d/apps/rotater/` | `/apps/rotater/` |
| `/3d/apps/gcoder/` | `/apps/3mf-reader/` |
| `/3d/apps/spooler/` | `/apps/spooler/` |
| `/labs/timer/` | `/apps/timer/` |
| `/labs/note/` | `/apps/note/` |
| `/labs/tracker/` | `/apps/tracker/` |
| `/labs/pad/` | `/apps/pad/` |
| `/labs/today-list/` | `/apps/today-list/` |
| `/labs/postsforpause/` | `/apps/postsforpause/` |
| `/labs/` and `/labs/index.html` | `/apps/` |
| `/3d/` and `/3d/index.html` | `/apps/#3d-apps` |
| `/3d/apps/` and `/3d/apps/index.html` | `/apps/#3d-apps` |
| `/labs/home/` | `/apps/` |
| `/labs/design-system/*` | `/smoothie/*` |
| `/labs/smoothie/*` | `/smoothie/*` |

Special prefix redirects (excluding the worker script exceptions in Section 4.2):

| Legacy Prefix | Final Prefix |
|---|---|
| `/3d/apps/rotater/*` | `/apps/rotater/*` |
| `/3d/apps/gcoder/*` | `/apps/3mf-reader/*` |
| `/3d/apps/spooler/*` | `/apps/spooler/*` |
| `/labs/timer/*` | `/apps/timer/*` |
| `/labs/note/*` | `/apps/note/*` |
| `/labs/tracker/*` | `/apps/tracker/*` |
| `/labs/pad/*` | `/apps/pad/*` |
| `/labs/today-list/*` | `/apps/today-list/*` |
| `/labs/postsforpause/*` | `/apps/postsforpause/*` |

External redirect follow-up:

| Legacy Domain Path | Final URL |
|---|---|
| `https://postsforpause.com/*` | `https://mindcubby.com/apps/postsforpause/*` |

### 4.1 Do Not Use a Blanket `/labs/*` Redirect

`/labs/` currently contains public apps plus implementation infrastructure such as `/labs/sw.js`, `/labs/icons/`, documentation, and archived files. Redirect rules must target known public prefixes above rather than blindly replacing `/labs/` with `/apps/`.

### 4.2 Service-Worker URL Exceptions

Do not 301 a legacy service-worker script URL. Browsers can reject a service-worker script update when the script request resolves through a redirect, leaving the old worker active.

Keep these script URLs available as successful JavaScript responses during the migration:

| Legacy Worker URL | Migration Behavior |
|---|---|
| `/labs/sw.js` | Serve a retirement worker at the existing URL |
| `/labs/note/sw.js` | Serve a retirement worker at the existing URL |
| `/labs/tracker/sw.js` | Serve a retirement worker at the existing URL |
| Any later-discovered legacy `*/sw.js` URL | Keep as a retirement response until registrations are verified |

Public navigation paths may receive 301 responses, but old worker script URLs must remain 200 responses long enough for existing clients to update. The prefix redirect rules therefore need explicit exclusions for `sw.js` and any service-worker registration endpoint.

## 5. Hosting and 301 Redirect Requirement

This repository is hosted on GitHub Pages for `mindcubby.com`. GitHub Pages does not provide a repository `_redirects` file that can produce real HTTP 301 responses.

Before implementation, confirm the available redirect provider:

1. Preferred: configure 301 redirect rules at the existing DNS/CDN edge, such as the provider already fronting `mindcubby.com`.
2. Alternative: move the hosting/redirect layer to a provider with explicit static redirect rules.
3. Fallback: keep lightweight redirect pages and JavaScript at legacy paths.

The fallback is useful for visitors but normally returns HTTP 200 or a client-side redirect, not a true 301. Therefore, the SEO requirement is not complete unless route responses can be verified as HTTP 301.

Existing static redirect stubs may remain in the repository in addition to edge redirects so bookmarks still resolve if the edge configuration is ever unavailable.

If temporary 302 redirects are used to validate a rule safely, switch them to 301 only after the destination, query handling, child paths, and worker exclusions have been verified.

**Stop/go gate:** Do not begin moving public app directories until a real 301 mechanism is confirmed. If only meta refresh or JavaScript redirects are available, either provision an edge/static redirect provider or explicitly defer the SEO-complete claim.

## 6. Implementation Sequence

### 6.1 Step 1 — Rename GCODER at the Existing URL

Complete and deploy the rename before moving directories or routes.

Update all active user-facing surfaces:

- Page heading, title, app metadata, manifest display name, description, and icon labels
- Homepage and `/apps/` product card title, description, alt text, and click destination
- Status messages, alerts, Markdown attribution, and downloaded ZIP naming
- Active README, privacy, brief, changelog, and package description
- Root `README.md` and `3d/README.md`
- Preview logo and screenshot naming only when an updated asset is supplied or intentionally regenerated
- Visible “Labs Apps” wording on the app catalog

Keep unchanged during Step 1:

- `/3d/apps/gcoder/`
- The `gcoder` source folder and asset paths
- `g-coder_*` storage keys
- Current persisted data and parser schema
- The JavaScript parser API and `GCODERPrintGuide` internal global
- The `.gcode` compatibility workflow

Step 1 verification:

- Process the representative 3MF and confirm the exact same object/range output.
- Confirm Markdown still opens and exports correctly under the new attribution.
- Confirm JSON and CSV content is unchanged except where a user-facing product name is intentionally included.
- Confirm restored localStorage sessions still load.
- Confirm the current `/3d/apps/gcoder/` route remains fully functional.
- Run the 3MF Reader unit tests and a mobile overflow check.
- Confirm no `g-coder_*` persisted state was renamed or discarded.

Commit Step 1 separately so it can be deployed and rolled back independently.

### 6.2 Step 2 — Prepare Canonical `/apps/` Directories

Move each complete app as a unit rather than copying it into a second active location:

- `3d/apps/rotater/` → `apps/rotater/`
- `3d/apps/gcoder/` → `apps/3mf-reader/`
- `3d/apps/spooler/` → `apps/spooler/`
- `labs/timer/` → `apps/timer/`
- `labs/note/` → `apps/note/`
- `labs/tracker/` → `apps/tracker/`
- `labs/pad/` → `apps/pad/`
- `labs/today-list/` → `apps/today-list/`
- `labs/postsforpause/` → `apps/postsforpause/`

Keep the existing `/apps/index.html` as the catalog. Do not move app assets into a shared monolith; each app remains self-contained.

Before moving, audit every moved app for:

- Relative asset paths
- Root-relative `/labs/...` or `/3d/apps/...` imports
- Hard-coded canonical, Open Graph, Twitter, README, or download URLs
- Service worker URLs and cache precache lists
- Manifest `start_url`, `scope`, `id`, icons, and app name
- Local test commands or scripts that assume the old folder path
- Source-repository links in READMEs and footers
- Generated filenames and share/export text that contain `GCODER`

### 6.3 Step 3 — Update Canonical References

Update active references in these surfaces:

- `index.html`
- `apps/index.html`
- Shared Smoothie app selector and footer/app navigation
- Home / All Apps return links in Rotater, 3MF Reader, and Spooler
- `README.md`, `3d/README.md`, and other active site documentation
- App READMEs, changelogs, privacy policies, and development commands
- App canonical, Open Graph, Twitter, PWA, and generated sharing URLs
- Rotater configuration/share defaults that currently contain the old GitHub Pages path
- Posts for Pause internal and external home links
- Portfolio navigation and case-study links in the separate portfolio project, as a coordinated follow-up

Change public category labels, but do not replace `labs-*` web-component tags, module filenames, or JavaScript classes in this step.

After the reference update, legacy URL strings should remain only in:

- Redirect configuration
- Redirect stubs or service-worker retirement code
- Compatibility/migration documentation
- Tests for legacy redirects

### 6.4 Step 4 — Configure Redirects

Apply the redirect matrix in Section 4 at the selected edge/hosting layer.

Requirements:

- Use permanent **301** responses for public legacy routes.
- Preserve query parameters.
- Canonicalize missing trailing slashes to the trailing-slash destination.
- Preserve app asset and deep-link child paths so old cached content continues to resolve.
- Exclude legacy `sw.js` script URLs from 301 handling as defined in Section 4.2.
- Map old `/3d/apps/gcoder/*` paths to `/apps/3mf-reader/*`.
- Map all Posts for Pause document paths, including `all.html` and individual post pages.
- Resolve the `postsforpause.com` expiry decision before this week's deadline. If it is retained, deploy a catch-all 301 to the currently live `/labs/postsforpause/` prefix; do not wait for `/apps/` to exist.

Add or retain minimal static redirect pages at old app roots as a fallback. Each page should:

- Use the new canonical URL
- Set `robots` to `noindex` only for the fallback page
- Redirect with JavaScript and `<meta http-equiv="refresh">`
- Avoid duplicating app code

### 6.5 Step 5 — Migrate Service Workers and PWA State

Service workers are path-scoped and require a dedicated migration plan.

#### New Locations

- Move active per-app service workers and manifests with their apps.
- Update relative scopes, precache paths, cache names, and navigation fallbacks for the new `/apps/` location.
- Add stable manifest `id` values using the new canonical app paths where supported.
- Keep app-specific storage keys unchanged.
- Keep service-worker cache cleanup namespaced. A worker must not delete unrelated app caches merely because they share the same origin.
- Test fresh installs separately from existing installed shortcuts; changing a manifest identity, `start_url`, or `scope` can make a browser treat the new route as a different installed app.

#### Legacy Locations

Do not delete the following until existing registered clients have been accounted for:

- `/labs/sw.js`
- `/labs/note/sw.js`
- `/labs/tracker/sw.js`
- Any archived service workers still registered by real clients

These paths must remain 200 JavaScript responses, not redirect responses, for the worker-update phase.

Deploy a retirement response at the old service-worker script URLs that:

1. Claims the update for the legacy scope
2. Stops serving cached legacy pages as if they were canonical
3. Deletes or versions the old caches deliberately
4. Redirects navigation requests to the matching `/apps/...` URL
5. Allows the legacy scope to be retired without breaking the new app scope

The old worker should only remove caches with its own cache-family prefix unless a broader cleanup has been tested.

#### PWA Verification

For every app that currently has a manifest, including Rotater, Spooler, 3MF Reader, Timer, DailyNote, Pad, and Posts for Pause:

- Fresh installation uses the new URL.
- Existing installed shortcuts are tested from a previously cached installation when possible.
- A moved app does not lose origin-scoped localStorage or IndexedDB data.
- Old and new service-worker scopes do not fight for control.
- Offline fallback either loads the new canonical page or directs the user online to it.

### 6.6 Step 6 — SEO and Discovery Cleanup

- Set each new app page's canonical URL to its final `/apps/.../` URL.
- Update Open Graph and Twitter URL/image metadata.
- Update structured data that references an app URL.
- Update or create a live sitemap if the site introduces one; the file in `docs/archive/phase-1/` is historical and must not be treated as canonical.
- Ensure legacy redirect pages do not become competing indexed copies.
- Verify all homepage, catalog, footer, README, and shared-navigation links point directly to canonical URLs.
- Keep the `/apps/` catalog as the single browsable directory for both 3D and Labs apps.
- Use public wording such as **Apps** or **Productivity Apps** instead of “Labs Apps,” while retaining `labs-*` only as an internal compatibility namespace.

## 7. Validation Checklist

### 7.1 HTTP and Redirects

- [ ] Every old app root returns `301` with the exact destination from Section 4.
- [ ] Every final app URL returns `200`.
- [ ] `index.html` and missing-trailing-slash variants converge on the canonical route.
- [ ] Query strings are preserved.
- [ ] Posts for Pause child pages redirect without losing their filename.
- [ ] The `postsforpause.com` decision is complete; if retained, deep paths return verified catch-all 301s to a live MindCubby route.
- [ ] Legacy service-worker script URLs remain 200 JavaScript responses until migration is complete.

### 7.2 Repository Integrity

- [ ] `rg` finds no active internal links to `/3d/apps/...` or `/labs/(timer|note|tracker|pad|today-list|postsforpause)`.
- [ ] Remaining legacy strings are limited to redirects, compatibility code, migration tests, or archived documentation.
- [ ] Every relative and root-relative asset request on each new route resolves successfully.
- [ ] No app is duplicated under both an active old folder and an active new folder.
- [ ] Markdown links and local development instructions use the new paths.
- [ ] Active public copy does not present “Labs” as an app category.
- [ ] `labs-*` components remain functional during the route migration.

### 7.3 Browser and App Behavior

- [ ] All nine app cards open the expected final URLs.
- [ ] Shared app navigation uses the final URLs.
- [ ] Rotater, 3MF Reader, and Spooler each provide clear Home and All Apps links.
- [ ] Every app renders on desktop and phone widths.
- [ ] Local notes, tracker entries, Today List items, Spooler data, Rotater settings, and 3MF Reader restored data survive the same-origin path change.
- [ ] Existing service-worker clients redirect safely and new clients register only in the new scope.
- [ ] Fresh and cache-warmed navigation both work.
- [ ] Cache cleanup in one migrated app cannot delete another app's cache.

### 7.4 3MF Reader

- [ ] The supplied representative 3MF still produces 2 STL entries, 13 object overrides, 8 height modifiers, and 642 global settings.
- [ ] All four export actions work.
- [ ] The 3MF Markdown and ZIP attribution use **3MF Reader**.
- [ ] ZIP contents still include the exact original upload.
- [ ] G-code limitation messaging remains accurate.
- [ ] Legacy stored GCODER sessions restore without data loss.

## 8. Rollout Strategy

1. Resolve the expiring `postsforpause.com` decision immediately; if retained, deploy and test catch-all redirects to the currently live `/labs/postsforpause/` route.
2. Merge and verify the public-name-only rename at the old route.
3. Verify the 301 mechanism independently with one reversible test route.
4. Move the app directories and update canonical/internal references.
5. Add Home / All Apps navigation to the three 3D tools as part of the same reference update.
6. Deploy new canonical routes and compatibility redirects in the same release.
7. Verify every row in the URL matrix against production.
8. Update the separate portfolio repository to use the new canonical URLs and complete its related checklist independently.
9. If the legacy domain was renewed, retain its `/labs/` redirect chain or optionally update it directly after `/apps/` is live.
10. Keep legacy service-worker retirement files through the migration window.
11. Remove obsolete redirect-page code only after redirects, installed-app migration, and search indexing are verified; do not delete legacy service-worker script URLs prematurely.

The rename commit and route-migration commit should remain separate to make rollback surgical.

## 9. Rollback Plan

If a moved app fails:

1. Revert the route references to the previous URL.
2. Reverse the corresponding directory move.
3. Remove or disable its new redirect rule.
4. Restore the previous service-worker version at its original scope.
5. Keep the already-safe public **3MF Reader** rename unless the rename itself caused the incident.

Because same-origin browser data keys are unchanged, rollback does not require rewriting user data.

## 10. Definition of Done

The website-consolidation URL migration is complete only when all of the following are true:

- All ten canonical URLs in Section 3 are live and correct.
- Every mapped public legacy route responds with a verified HTTP 301.
- Public navigation routes respond with 301s while explicitly excluded legacy worker script URLs intentionally remain 200 migration responses.
- No active public navigation uses a legacy `/labs/...` or `/3d/apps/...` URL.
- Rotater, 3MF Reader, and Spooler provide working Home and All Apps navigation.
- Public app-facing copy no longer presents “Labs” as a category; internal `labs-*` component compatibility remains intact.
- 3MF Reader is consistently named at the UI, document, metadata, export, and catalog levels.
- No saved user data is lost.
- Service workers and installed-app manifests behave correctly at their new scopes.
- Posts for Pause deep links redirect correctly within MindCubby; the separate expiry-domain outcome is either verified or explicitly accepted.
- The `postsforpause.com` expiry decision is resolved: either renew plus verified catch-all redirects, or explicitly accept that all old-domain URLs will stop working.
- Tests, mobile checks, link validation, and 3MF Reader sample-file verification all pass.
- The separate portfolio site's navigation and related content work are either completed and verified in that repository or explicitly recorded as the remaining external dependency when declaring only the MindCubby repository complete.

## 11. Known Gotchas

1. **GitHub Pages cannot supply repository-configured 301s.** A DNS/CDN rule or alternate redirect-capable host is required; meta refresh and JavaScript fallback do not satisfy the SEO requirement alone.
2. **Service-worker script redirects are special.** Redirect public page URLs, but keep legacy worker script URLs as 200 retirement responses until clients update.
3. **PWA identity may change with the path.** Test both old installed shortcuts and fresh installs because manifest `id`, `start_url`, and scope changes can be treated as a new installation.
4. **Origin storage is portable, but path caches are not.** localStorage and IndexedDB keys survive same-origin moves if their keys remain unchanged; scoped service workers and Cache Storage need deliberate migration.
5. **Do not let one worker clear another app's cache.** Existing per-app workers must restrict cleanup to their own cache-name family.
6. **Deep links matter.** Posts for Pause contains many individual HTML pages and an external legacy domain; prefix redirects must preserve the full child path.
7. **A route move can break more than navigation.** Audit Open Graph URLs, manifests, README links, share URLs, cached assets, root-relative imports, and repository documentation links.
8. **`labs-*` is an API, not only copy.** Public terminology can change now; renaming the 44 custom elements is a major-version Smoothie migration and should not be mixed into the route move.
9. **3MF Reader is a user-facing rename, not a parser rewrite.** Preserve parser globals, source folders where safe, storage keys, schemas, and G-code compatibility during Step 1.
10. **`postsforpause.com` has a deadline.** Its root redirects, but deep paths currently return duplicate 200 pages. Domain expiry removes redirect capability entirely, so the retain-versus-release decision cannot wait for the later `/apps/` deployment.
