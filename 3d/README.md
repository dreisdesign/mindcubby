# 3D Tools

A collection of browser-based apps and utility scripts for 3D modeling, STL processing, and asset conversion.

## Apps

Interactive web applications—no installation required, runs entirely in your browser.

### [Rotater](apps/rotater/)
View and export rotating 3D STL models as animated GIF, MP4, or PNG snapshot. Customize spin, tilt, wobble, and appearance with real-time preview.

**[Try Rotater](https://dreisdesign.github.io/mindcubby/3d/apps/rotater/)** | [Docs](apps/rotater/README.md) | [Roadmap](apps/rotater/ROADMAP.md)

### [Grabber](apps/gcoder/)
Inspect structured 3MF print setups with STL relationships, object settings, height-range modifiers, profile changes, and portable exports. G-code remains available as a compatibility input.

**[Try Grabber](https://dreisdesign.github.io/mindcubby/3d/apps/gcoder/)** | [Docs](apps/gcoder/README.md)

---

## Scripts

> [!NOTE]
> These Blender and catalog utilities are currently maintained in the local-only `3d/scripts/` workspace and are intentionally not tracked in the public repository. The descriptions below document the workflow without claiming that a fresh clone contains the source files.

### convert-svg-to-stl
Batch convert 2D vector graphics (.svg) to print-ready 3D models (.stl). Optimized for face-down multi-color printing and text-based models.

**Usage:** Paste the local script into Blender's Scripting workspace and run it.

### drop-and-center-stl
Center 3D models on the build plate (XY center at origin, Z at bottom).

**Usage:** Paste the local script into Blender's Scripting workspace and run it.

### generate-thumbnails
Batch render 3D STL models to PNG thumbnails via Blender with customizable lighting, camera, and color schemes.

**Usage:** Paste the local script into Blender's Scripting workspace and run it (Blender 3.0+).

**Features:**
- Smart color-coding based on part properties (texture, position, type)
- Configurable EEVEE or Cycles rendering
- Organized output matching input structure (variants/positions)
- Skips already-rendered images

### build-pdf-catalog
Generate multi-page PDF catalogs from thumbnail images organized by variant and position.

**Usage:** Run the local `python3 build-pdf-catalog.py` utility (Python 3.7+, requires PIL and ReportLab).

**Features:**
- Automatic metadata extraction from filenames
- Configurable grid layout (6×3 default, customizable)
- Multi-page PDFs with variant titles and pagination
- Landscape letter-size format with branding footer
- Smart image spacing and label positioning

### chainmaker
Generate batches of spiral print-in-place chain STLs in Blender from a single base-link STL.

**Features:**
- Single-value or range controls for link count, loop spacing, pitch, and radial offset
- Spacing increments as small as `0.01 mm`
- Consistent filenames ordered by link count, spacing, pitch, and offset
- Nearest-minute hours/minutes print-time estimate appended for the calibrated slicer settings
- Example: `chain_spiral_total_links_36_spacing_18.10mm_pitch_4.08mm_offset_1.00mm_est_00h49m.stl`

**Estimate:** The print-time suffix is based on `187.306 + (75.908 × links)` seconds. It is specific to the settings used for calibration and is rounded to the nearest minute; re-slice for a confirmed time.

---

## Workflow

Typical asset production pipeline:

1. **Center models** → `drop-and-center-stl` (prepare for printing)
2. **Generate thumbnails** → `generate-thumbnails` (render for catalog)
3. **Build catalog** → `build-pdf-catalog` (create product catalog PDF)

---

## All tools are local & private
No data uploads, no tracking. Everything runs on your machine.
