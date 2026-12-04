# Website Consolidation — Navigation & Footers

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

**Status:** Planning  
**Parent plan:** [Website consolidation overview](./README.md)

## Objective

Ensure every app has a clear route back to MindCubby and the app catalog, while shared Smoothie navigation uses the new canonical URLs.

## Current Audit

- Responsive appearance controls: complete.
- Smoothie-powered productivity apps already have footer/settings patterns.
- Rotater does not expose a direct MindCubby Home/All Apps link in its current page header or footer.
- 3MF Reader currently ends with a Learn More link, not Home/All Apps navigation.
- Spooler does not currently expose shared Home/All Apps navigation.
- The homepage and `/apps/` already provide the catalog entry points, but app-level return paths remain incomplete.

## Required 3D-App Navigation

Add to Rotater, 3MF Reader, and Spooler:

- **Home** → `https://mindcubby.com/`
- **All Apps** → `https://mindcubby.com/apps/`
- Optional app-specific docs link where already present

Use the least disruptive pattern per app:

- Smoothie footer/header component where already practical
- Lightweight navigation links where a full Smoothie conversion would create unnecessary work

Do not bundle the full 3D Smoothie redesign into this bucket.

## Shared Navigation Updates

Update:

- `libs/.../labs-apps-selector.js`
- Shared footer destinations
- Homepage cards
- `/apps/` catalog cards
- README and development links

Shared navigation must use canonical `/apps/.../` URLs directly after migration.

## Public Terminology

Replace the visible **Labs Apps** label with **Productivity Apps** or **Apps**.

Keep `labs-*` tags, filenames, classes, and component imports unchanged in this workstream. See [Smoothie Terminology](./smoothie-terminology.md).

## Validation

- [ ] Each of the nine apps links to Home and/or All Apps without a redirect detour.
- [ ] Rotater, 3MF Reader, and Spooler expose both required links clearly.
- [ ] The shared app selector contains final URLs.
- [ ] Desktop and mobile layouts do not overflow.
- [ ] Keyboard focus, labels, and external-link behavior remain intact.
- [ ] Productive-app footer/settings behavior is unchanged.
- [ ] No active public category label says “Labs Apps.”
