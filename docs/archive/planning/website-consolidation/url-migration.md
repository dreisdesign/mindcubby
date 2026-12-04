# Website Consolidation — URL Migration

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

**Status:** Planning  
**Parent plan:** [Website consolidation overview](./README.md)

## Objective

Move all public apps to `mindcubby.com/apps/[slug]/`, preserve old links with verified 301 responses, and migrate service workers/PWA metadata without losing same-origin user data.

## Slug Policy

Keep existing slugs except for the renamed product:

| App | Canonical URL |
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

Normalizing `timer`, `note`, or `postsforpause` to display-name slugs is a separate future project.

## Directory Moves

Move each complete app as one unit:

```text
3d/apps/rotater/          -> apps/rotater/
3d/apps/gcoder/           -> apps/3mf-reader/
3d/apps/spooler/          -> apps/spooler/
labs/timer/               -> apps/timer/
labs/note/                -> apps/note/
labs/tracker/             -> apps/tracker/
labs/pad/                  -> apps/pad/
labs/today-list/          -> apps/today-list/
labs/postsforpause/       -> apps/postsforpause/
```

Keep `apps/index.html` as the catalog.

## Legacy Redirect Matrix

| Legacy URL or Prefix | Final URL or Prefix |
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
| `/labs/` and `/labs/index.html` | `/apps/` |
| `/3d/` and `/3d/index.html` | `/apps/#3d-apps` |
| `/3d/apps/` and `/3d/apps/index.html` | `/apps/#3d-apps` |
| `/labs/home/` | `/apps/` |
| `/labs/design-system/*` | `/smoothie/*` |
| `/labs/smoothie/*` | `/smoothie/*` |
| `https://postsforpause.com/*` | Canonical MindCubby Posts for Pause path, only if the domain remains active |

Preserve query strings, trailing-slash behavior, and Posts for Pause child filenames.

## Posts for Pause Domain Expiry Gate

**Verified on 2026-12-02:**

- `https://postsforpause.com/` returns 301 to `https://mindcubby.com/labs/postsforpause/`.
- `https://postsforpause.com/all.html`, `index.html`, and individual post paths currently return 200 from the retained `postsforpause.com/` hosting folder.
- The old hosting folder therefore remains live duplicate content, not just an unused backup.
- `/apps/postsforpause/` is not yet live.

Choose one path before the domain expires:

### Option A — Preserve Old Links

Recommended if old backlinks, bookmarks, or shared direct-post URLs still matter.

1. Renew the domain for a deliberate transition period.
2. Replace root-only domain forwarding with a catch-all 301 rule that maps:
   - `postsforpause.com/$path`
   - to `mindcubby.com/labs/postsforpause/$path` now
3. Keep query strings.
4. Verify root, `all.html`, and at least one individual post.
5. After the MindCubby route migration, the 301 from `/labs/postsforpause/*` to `/apps/postsforpause/*` will complete the chain. A later direct-domain redirect update to `/apps/` is optional cleanup, not a prerequisite.

Do not point the old domain directly at `/apps/postsforpause/` until that route returns 200.

### Option B — Let the Domain Expire

Use this only if preserving old Posts for Pause links is no longer important.

- Confirm canonical MindCubby links no longer advertise `postsforpause.com`.
- Save/export the old domain folder to archival storage.
- Let the DNS/domain registration expire.
- Expect old root and deep URLs to stop working; no redirect can survive after the domain is no longer controlled.

After the chosen transition is stable:

- The retained `postsforpause.com/` folder in the external `danrtzaq` repository may be moved under that repository's `_archive/`.
- Do not move or delete it while deep paths are still serving live 200 responses.
- Update its `.htaccess` or hosting-level forwarding only in that separate repository, with explicit verification before deployment.
- When any old domain or legacy content is later removed from active use, preserve tracked material in archive storage or move local-only copies to macOS Trash; do not permanently delete it.

## 301 Requirement and Stop/Go Gate

GitHub Pages does not provide repository-configured `_redirects` rules that emit real HTTP 301 responses.

Before moving public app directories:

1. Confirm a DNS/CDN edge that can issue 301s, or
2. Move hosting/redirect handling to a provider with static redirect rules.

Meta refresh and JavaScript stubs are fallback navigation only. They do not satisfy the SEO-complete requirement.

**Stop:** Do not begin the route move if the only available mechanism is a 200/meta-refresh page.  
**Go:** Proceed after one reversible test route returns the expected 301, preserves queries, and can exclude worker scripts.

## Service-Worker Exception

Do not redirect service-worker script requests with 301.

Keep these URLs as successful JavaScript responses long enough for installed clients to update:

- `/labs/sw.js`
- `/labs/note/sw.js`
- `/labs/tracker/sw.js`
- Any later-discovered legacy worker URL

Serve a retirement worker at each old location that claims the legacy scope, redirects navigations to the new route, and deletes only that worker's own cache family.

## PWA and Storage

- Update manifest `start_url`, `scope`, icons, name, description, and stable `id`.
- Keep localStorage/IndexedDB keys unchanged.
- Test existing installed shortcuts separately from fresh installs.
- Prevent one worker from deleting another app's Cache Storage entries.
- Verify offline behavior at both old and new scopes during the migration window.

## Pre-Move Audit

Check every app for:

- Relative and root-relative asset imports
- Hard-coded old URLs
- Canonical, Open Graph, Twitter, and repository links
- Worker registration and precache paths
- Manifest identity and icon paths
- Share URLs and generated export text
- Local scripts/documentation that assume old folders

## Repository and Browser Validation

- [ ] Every public legacy route returns 301.
- [ ] Every canonical route returns 200.
- [ ] Old worker script URLs intentionally remain 200 during retirement.
- [ ] `index.html` and slash variants converge correctly.
- [ ] Query strings and Posts for Pause deep links survive.
- [ ] The expiring-domain decision is documented, and either deep-path redirects are verified or the loss of old-domain URLs is explicitly accepted.
- [ ] All nine cards and shared navigation open the new URLs.
- [ ] Assets resolve from moved folders.
- [ ] No active internal links retain `/3d/apps/...` or the listed `/labs/...` app routes.
- [ ] Existing local user data restores after the same-origin path change.
- [ ] Fresh and cache-warmed navigation pass.

## Rollback

1. Disable the affected redirect rule.
2. Revert the directory move and canonical references for that app.
3. Restore its previous worker response at the legacy scope.
4. Keep the 3MF Reader public rename if branding was not the cause.

Rollback does not require rewriting user storage when keys remain unchanged.
