# Website Consolidation — Portfolio Follow-up

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

**Status:** External / unverified  
**Parent plan:** [Website consolidation overview](./README.md)

## Scope

These changes belong to the separate `danrtzaq` repository (`danreisdesign.com`) and cannot be implemented in this MindCubby repository. The relevant public files have now been identified.

## Known URL Inventory

`public_html/about/index.html` currently links to:

- `https://mindcubby.com/3d/apps/rotater/`
- `https://mindcubby.com/3d/apps/gcoder/`
- `https://mindcubby.com/3d/apps/spooler/`

`public_html/labs/index.html` currently links to:

- `https://mindcubby.com/labs/`
- `https://mindcubby.com/labs/design-system/`
- `https://mindcubby.com/labs/timer/`
- `https://mindcubby.com/labs/note/`
- `https://mindcubby.com/labs/tracker/`
- `https://mindcubby.com/labs/pad/`
- `https://mindcubby.com/labs/today-list/`

The Rotater portfolio case-study content is present under `public_html/portfolio/mindcubby/rotater-3d-studio/`; audit any outbound app CTA added there before deployment.

## Required Follow-up

- Point primary portfolio navigation to `https://mindcubby.com/`.
- Link the apps navigation item to `https://mindcubby.com/apps/`.
- Consolidate separate “3D” and “Labs” navigation after auditing the existing Labs link.
- Refresh About-page copy with outbound MindCubby links.
- Update case studies to use the final canonical app URLs.
- Rename the current G-coder portfolio wording to **3MF Reader** only when the public rename ships.
- Replace the known legacy links with:
  - Rotater → `https://mindcubby.com/apps/rotater/`
  - 3MF Reader → `https://mindcubby.com/apps/3mf-reader/`
  - Spooler → `https://mindcubby.com/apps/spooler/`
  - Productivity catalog → `https://mindcubby.com/apps/`
  - Focus Timer → `https://mindcubby.com/apps/timer/`
  - DailyNote → `https://mindcubby.com/apps/note/`
  - Tracker → `https://mindcubby.com/apps/tracker/`
  - Pad → `https://mindcubby.com/apps/pad/`
  - Today List → `https://mindcubby.com/apps/today-list/`
  - Smoothie → `https://mindcubby.com/smoothie/`
- Verify links again after the MindCubby URL migration is live.

## Release Order

Do not update the portfolio to new `/apps/...` URLs before the MindCubby destinations return 200. Preferred sequence:

1. Finish 3MF Reader rename at the legacy route.
2. Publish canonical `/apps/...` routes and verified redirects.
3. Update the two identified portfolio files and any case-study CTAs in the same release window.
4. Run an outbound-link check from the deployed portfolio.

Until that sequence runs, the portfolio may continue using the legacy URLs; the MindCubby redirect layer must protect existing visitors.

## Posts for Pause Domain Dependency

The same external repository also owns `postsforpause.com/`. The domain expires this week, and its root redirects while deep pages still serve from that folder. Treat domain renewal/redirect strategy as a separate urgent publishing decision, not as portfolio cleanup.

If that folder is later retired, archive tracked content first or move local-only copies to macOS Trash. Do not permanently delete the legacy domain tree.

## Completion Rule

Website consolidation can be declared complete for this repository after the local workstreams pass their definition of done. The release notes must state separately whether the portfolio follow-up has been completed in its own repository.

Do not mark the external tasks complete based only on this plan.
