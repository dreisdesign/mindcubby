# Logo Asset Inventory

**Audit date:** 2026-12-02
**Cleanup status:** Audit complete; asset batch pending

This directory has one active set and several retained design/export variants. "Active" below means the exact repository-relative path appears in current tracked or newly organized source. It does not prove whether an external site hotlinks a public URL, so preserve a reversible archive even when moving a no-reference file.

## Archive Convention

- `_archive/` — lowercase, ignored, local-only source history and legacy exports.
- Do not create a parallel tracked `archive/` folder under `assets/logos/`.
- Keep active runtime assets outside `_archive/`.
- Do not permanently delete logo files during cleanup; move candidates to `_archive/` and keep the original in Git history/Trash as applicable.

## Active Assets

### Brand and Social

- `mindcubby--official-icecream-logo.png`
- `logos_Etsy--icon-circle.svg`
- `logos_Printables--icon-circle.svg`
- `logos_TikTok--icon-circle.svg`
- `logos_YouTube--icon-circle.svg`

### 3D Apps

- `mindcubby--3d-apps--rotater.svg`
- `mindcubby--3d-apps--gcoder.svg`
- `mindcubby--3d-apps--spooler.svg`

### Productivity Apps and Smoothie

- `mindcubby--labs-apps--focus-timer.svg`
- `mindcubby--labs-apps--daily-note.svg`
- `mindcubby--labs-apps--tracker.svg`
- `mindcubby--labs-apps--pad.svg`
- `mindcubby--labs-apps--today-list.svg`
- `mindcubby--labs-apps--posts-for-pause.svg`
- `mindcubby--design--smoothie.svg`

## Active Non-Logo Asset

- `../headshot.png`

## Active Preview Assets

- `../previews/3d-apps/rotater-mobile-preview.jpg`
- `../previews/3d-apps/grabber/3d_apps_grabber--home.jpg`
- `../previews/3d-apps/spooler-mobile-preview.jpg`
- `../previews/labs-apps/focus-timer-mobile-preview.jpg`
- `../previews/labs-apps/daily-note-mobile-preview.jpg`
- `../previews/labs-apps/tracker-mobile-preview.jpg`
- `../previews/labs-apps/pad-mobile-preview.jpg`
- `../previews/labs-apps/today-list-mobile-preview.jpg`
- `../previews/labs-apps/posts-for-pause-mobile-preview.jpg`

## Recommended Cleanup

The audit found 37 tracked assets with no exact reference in the non-archived repository source. The conservative recommendation is to move 25 into ignored `_archive/` destinations below while retaining 12 PNG app-logo alternates pending a decision about external/direct URL use.

Because the archive is intentionally ignored, Git will show original tracked paths as removals when the active copies cease to ship. The asset batch must preserve the moved files locally and retain their earlier versions in Git history.

### Nested Figma/Source Export Destinations — 6

- `_archive/source-exports/3D/mindcubby--3d-apps--rotater.svg`
- `_archive/source-exports/Logos/Property 1=GitHub--full.svg`
- `_archive/source-exports/Logos/Property 1=logos_Etsy--full.svg`
- `_archive/source-exports/Logos/Property 1=logos_Printables--full.svg`
- `_archive/source-exports/Logos/Property 1=logos_TikTok--full.svg`
- `_archive/source-exports/Logos/Property 1=logos_YouTube--full.svg`

The `3D/` and `Logos/` folders are duplicate/source-export organization, not active runtime directories. Recommended action: move both folders into `_archive/source-exports/` after checking external hotlinks.

### App PNG Alternates Retained — 12

- `mindcubby--3d-apps--gcoder.png`
- `mindcubby--3d-apps--rotater.png`
- `mindcubby--3d-apps--spooler.png`
- `mindcubby--design--smoothie.png`
- `mindcubby--labs-apps--daily-note.png`
- `mindcubby--labs-apps--focus-timer.png`
- `mindcubby--labs-apps--labs-home.png`
- `mindcubby--labs-apps--pad.png`
- `mindcubby--labs-apps--posts-for-pause--favicon@2x.png`
- `mindcubby--labs-apps--posts-for-pause@2x.png`
- `mindcubby--labs-apps--today-list.png`
- `mindcubby--labs-apps--tracker.png`

Current runtime uses the matching SVG files. These PNGs remain active because direct external/social URLs cannot be proven absent from this repository audit. If those public URLs are not needed, move them to `_archive/png-exports/` in a later decision.

### Legacy App SVG Destinations — 2

- `_archive/legacy-apps/mindcubby--labs-apps--labs-home.svg`
- `_archive/legacy-apps/mindcubby--labs-apps--posts-for-pause--favicon.svg`

These do not match any current page reference. The active Posts for Pause card uses `mindcubby--labs-apps--posts-for-pause.svg`, while Posts for Pause has its own runtime favicon in its app folder.

### Legacy and Experimental Export Destinations — 16

- `_archive/experimental/3D.svg`
- `_archive/experimental/Flavor=CHOCOLATE.png`
- `_archive/experimental/Flavor=STRAWBERRY.png`
- `_archive/experimental/GitHub--full.svg`
- `_archive/experimental/Shape=Circle, Shape Color=Blue, Shape Noise=no, Background=White-1.png`
- `_archive/experimental/Shape=Circle, Shape Color=Blue, Shape Noise=no, Background=White.png`
- `_archive/experimental/Shape=Circle, Shape Color=Blue, Shape Noise=no, Background=White.svg`
- `_archive/experimental/etsy-icon.svg`
- `_archive/experimental/logos_Etsy--full.svg`
- `_archive/experimental/logos_GitHub--full.svg`
- `_archive/experimental/logos_Printables--full.svg`
- `_archive/experimental/logos_TikTok--full.svg`
- `_archive/experimental/logos_YouTube--full.svg`
- `_archive/experimental/mindcubby-logo-circle.svg`
- `_archive/experimental/tiktok-icon.svg`
- `_archive/experimental/youtube-icon.svg`

These are candidate source/history files. The `Shape=...White.svg` is especially large (about 7.9 MB and contains embedded image content), so keeping it in active tracked assets adds cost without a current runtime benefit.

### Orphan Preview Destination — 1

- `../previews/_archive/GCODER-UPLOAD.jpg`

The active homepage preview is `3d_apps_grabber--home.jpg`. Keep its ignored PNG source beside it under `assets/previews/3d-apps/grabber/`; the pre-commit hook generates the tracked JPEG.

## Recommendation

1. Keep the 25 exact-reference active assets in their current paths until the website route consolidation is complete.
2. Review the 12 retained PNG alternates for direct external use after the URL migration; archive only if their public URLs are no longer needed.
3. If a moved file is later needed, restore it from `_archive/` or Git history.
4. After a migration window, consider organizing active assets into `brand/`, `apps/`, and `social/` in a separate change with all references updated together. Do not mix that path normalization with the pending URL migration.
