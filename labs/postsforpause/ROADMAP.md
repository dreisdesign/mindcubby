# Posts for Pause Roadmap

## Required Publishing Work

- Migrate from `/labs/postsforpause/` to `/apps/postsforpause/`.
- Preserve every individual post URL with full-path redirects.
- Resolve the `postsforpause.com` expiry decision before the domain stops being available:
  - If old links matter, renew temporarily and replace root-only forwarding with a catch-all 301 to the current `/labs/postsforpause/` prefix.
  - If old links do not matter, let it expire and explicitly accept that root and deep old-domain URLs will stop working.
- After the MindCubby `/apps/postsforpause/` route is live, rely on the `/labs/*` to `/apps/*` redirect chain or update the domain-level rule directly.
- Do not move the retained `postsforpause.com/` hosting folder in the external `danrtzaq` repository while it is still serving live deep links.
- Verify the web manifest, icons, robots file, and 404 page at the new route.
- Review the robots `Sitemap` reference at the new route and create or remove it deliberately.

## Product Ideas

No new content/product features are currently specified. Add ideas here before creating a publishing or UI plan.
