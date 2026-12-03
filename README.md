#### <img src="assets/logos/mindcubby--official-icecream-logo.png" width="128">
# MindCubby

#### [<img src="3d/apps/rotater/rotater.png" width="128">](https://dreisdesign.github.io/mindcubby/3d/apps/rotater/)
**Rotater: View and export rotating 3D STL models as animated GIF, MP4, or PNG — entirely in your browser.**

- **No installation needed** – Upload an STL and go
- **Export formats** – GIF, MP4, or PNG
- **Client-side processing** – Your files never leave your machine
- **Customizable** – Adjust spin, tilt, wobble, and appearance

#### [**Try Rotater Now**](https://dreisdesign.github.io/mindcubby/3d/apps/rotater/)
[Docs](https://github.com/dreisdesign/mindcubby/blob/main/3d/apps/rotater/README.md) | [Python CLI](https://github.com/dreisdesign/mindcubby/blob/main/3d/apps/rotater/stl_rotate.py) | [Roadmap](https://github.com/dreisdesign/mindcubby/blob/main/3d/apps/rotater/ROADMAP.md)

---

#### [<img src="3d/apps/gcoder/assets/branding/gcoder.png" width="128">](https://dreisdesign.github.io/mindcubby/3d/apps/gcoder/)
**GCODER: Extract G-code settings and portable 3MF setup guides.**

#### [**Try GCODER Now**](https://dreisdesign.github.io/mindcubby/3d/apps/gcoder/)
[Docs](https://github.com/dreisdesign/mindcubby/blob/main/3d/apps/gcoder/README.md)

---

#### [<img src="3d/apps/spooler/spooler.svg" width="128">](https://dreisdesign.github.io/mindcubby/3d/apps/spooler/)
**Spooler: Track and manage 3D printer filament using NFC tags.**

- **NFC tagging** – Tag your filament spools with filament info
- **Track inventory** – Know what you have and where it is
- **Client-side storage** – All data stored locally in your browser
- **Easy export** – Download your inventory as CSV

#### [**Try Spooler Now**](https://dreisdesign.github.io/mindcubby/3d/apps/spooler/)
[Docs](https://github.com/dreisdesign/mindcubby/blob/main/3d/apps/spooler/README.md)

---

## Apps

Browser-based tools and applications exploring different workflows and features. The links below retain legacy routes until the website-consolidation URL migration is deployed.

#### [**Timer**](https://mindcubby.com/labs/timer/)
Simple, elegant interval timer for focused work sessions

#### [**Note**](https://mindcubby.com/labs/note/)
Quick notes that sync to your browser

#### [**Pad**](https://mindcubby.com/labs/pad/)
Minimalist text editor for distraction-free writing

#### [**Tracker**](https://mindcubby.com/labs/tracker/)
Track habits and patterns over time

#### [**Today List**](https://mindcubby.com/labs/today-list/)
Daily task list that resets each morning

#### [**Posts for Pause**](https://mindcubby.com/labs/postsforpause/)
Minimalist designs encouraging mindfulness and reflection. An original collection by Dan Reis exploring stress, awareness, kindness, and living in the moment.

**Legacy domain status:** the `postsforpause.com` root redirects to the current MindCubby path, but deep pages are still hosted from the old domain. A renewal/catch-all-redirect decision is required before the domain expires.

#### [**Smoothie Design System**](https://mindcubby.com/smoothie/)
Component library and design documentation for the Smoothie design system

---

## Project Structure

### Assets
Logos are centralized in `assets/logos/` for consistent management:
```
assets/logos/
├── mindcubby--*.{svg,png}  # Active brand and app assets
└── _archive/               # Ignored local-only source/export history
```

Active app logos generally use SVG for responsive scaling, with PNG variants where PWA and browser requirements need raster sizes.

The current usage audit and archive candidates are documented in [assets/logos/README.md](assets/logos/README.md).

---

## Home Page

The MindCubby home page (`index.html`) showcases the product lineup with a responsive header design:

**Features:**
- ✅ Responsive header with dynamic layout control
- ✅ Desktop layout: Full button controls visible (theme button + appearance toggle)
- ✅ Mobile layout: 3-dot menu toggle at ≤700px viewport width
- ✅ Adaptive title compression to prevent button overflow
- ✅ Smooth transitions between desktop and mobile layouts

**Design System Integration:**
- Uses Smoothie Design System v3.0 components
- Theme-aware styling (light/dark mode automatic)
- Ice cream cone logo with dynamic primary color
- "3D" badge next to title using SVG with stroke styling

---

## Development

### App preview screenshots

Place source screenshots as PNGs under `assets/previews/`, then enable the repository hook once per clone:

```bash
npm run setup:git-hooks
```

When a PNG exists under that directory, the pre-commit hook:

1. Generates a 384px-wide JPEG beside it with FFmpeg.
2. Stages the JPEG automatically and excludes the source PNG from the commit.
3. Leaves the original PNG locally for future regeneration.

Run `npm run optimize-previews` to optimize every local preview PNG without committing. FFmpeg must be installed.

### Smoothie App Architecture

The productivity apps (Timer, Note, Pad, Tracker, and Today List) use **Smoothie Design System v3.0**, a lightweight web component library with theme management and app-specific service-worker behavior. Their current `/labs/` URLs are implementation-era legacy routes scheduled for website consolidation.

**Quick Start:**
- See the [Smoothie contributor guides](docs/guides/smoothie/README.md) for system documentation and quick references
- Component registration patterns, CSS token system, and service worker caching strategy
- Best practices for future feature development
- Troubleshooting common issues

**Key Features:**
- ✅ 20+ reusable web components (buttons, cards, headers, footers, etc.)
- ✅ CSS token system for spacing, colors, and typography consistency
- ✅ Universal theme system with localStorage persistence (light/dark, 3 color flavors)
- ✅ Intelligent service worker caching (network-first for code, cache-first for assets)
- ✅ Shared pre-commit checks for preview optimization and Rotater smoke coverage
- ✅ Component registration guards (prevents double-definition errors)
- ✅ Query parameter-based cache busting (`?v=...` reviewed when component assets change)

### Local-Only Files

The `3d/scripts/` folder contains local development scripts, Blender files, and build artifacts. This folder is **not tracked in the public repository** to keep the repo size lean. These files are preserved locally for development purposes.

If cloning this repo, you'll need to recreate any project-specific scripts from the source documentation or configuration files.

Repository-level scripts are documented in [scripts/README.md](scripts/README.md). Current project plans and the idea roadmap start at [docs/README.md](docs/README.md).

---

## About

All tools run entirely in your browser. No data uploads, no tracking. Just utility.
[License](https://github.com/dreisdesign/mindcubby) (MIT)
