# Changelog

All notable changes to Grabber will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - 2026-12-09

### Added
- Added a compact native app selector for direct navigation among Grabber, Rotater, Spooler, All Apps, and MindCubby Home.
- Added an **on-device 3MF hierarchy summary** for OrcaSlicer/ElegooSlicer project files. GCODER now maps named STL objects to height-range modifiers, filters boilerplate values, and preserves every modifier boundary before global settings.
- Added geometry-aware and component-ID range mapping so modifier groups remain attached to the correct STL even when OrcaSlicer range IDs do not match wrapper object IDs.
- Invalidated older persisted 3MF hierarchy sessions so a one-time re-upload recomputes corrected object/range associations.
- Preserved every original height-range boundary and explicit non-boilerplate range option instead of merging adjacent ranges or hiding values inherited from the object defaults.
- Added **Export MD** for shareable 3MF setup instructions and **Export ZIP**, which contains Markdown (3MF), JSON, CSV, and the exact original upload. Export names now retain `.gcode` or `.3mf`.

### Security
- Escaped imported G-code and 3MF setting names/values before rendering the Settings hierarchy, preventing uploaded content from becoming executable HTML.
- Validated and sanitized session data restored from `localStorage`; unsafe object keys and malformed persisted payloads are now rejected and legacy bad state is cleared.
- Neutralized spreadsheet formula prefixes in exported CSV cells, protecting downloaded settings files from formula injection in spreadsheet applications.

### Fixed
- Kept the GCODER heading on one line and gave the upload control responsive padding at phone widths, preventing the title from wrapping onto overlapping lines. Clarified the primary action as “Select GCODE” with `.gcode or .3mf` directly underneath.
- Wrapped the results actions, processed timestamp, and long restored filenames on phone widths so GCODER no longer overflows the viewport after loading a file.

### Changed
- Added 3MF plate thumbnails beside the object hierarchy for visual context within each Plate section.
- Reorganized Plate sections around slicer objects, including Assembly instances and source STL names; internal 3MF object IDs are no longer shown.
- Bumped the restored 3MF summary schema so older cached results are reprocessed with object hierarchy and plate preview support.
- Added a separate Filament table with profile, filled Color cell, and exact hex value.
- Added a text jump navigation and corrected the result heading hierarchy to Project Details, Plates, Profile Modifications, and Global Settings.
- Replaced the pipe-delimited project context line with compact Project Details and separate Filament tables, one readable row per Filament or Extruder.
- Resolved scalar per-object, assembly-instance, and height-range Extruder values to their Filament or physical Extruder profile names outside the raw Global Settings section.
- Grouped per-filament printer/profile settings into a matrix with filament columns and separate First Layer / Other Layers rows; the matrix scrolls locally on narrow screens.
- Labeled indexed print settings with their actual filament profile when the 3MF represents a single-extruder multi-material project, and with Extruder labels for true multi-extruder projects.
- Added explicit Extruder 1/2/3 labels and units for indexed profile values in the on-screen and Markdown views, while retaining raw values in JSON and CSV exports.
- Added readable labels for common slicer enum values in rendered summaries and Markdown, including surface patterns, brim types, seam positions, skirt scope, wall generators, and fuzzy skin modes.
- Organized multi-plate 3MF results into separate Plate 1 / Plate 2 summary sections and added plate grouping to JSON, CSV, and Markdown exports.
- Preserved assembly and STL instance overrides separately, so values stored on an assembled part remain visible instead of being flattened into the parent Assembly object.
- Updated the Grabber page headline and supporting copy to emphasize grabbing all 3MF print settings and named support for Bambu Studio, ElegooSlicer, and OrcaSlicer 3MF projects.
- Updated the public tagline and footer to reflect 3MF troubleshooting/refinement workflows and direct visitors to MindCubby instead of the GitHub repository.
- Replaced the cdnjs JSZip request with a pinned, locally hosted 3.10.1 build and retained its license alongside the vendored runtime.
- Removed standalone sliced-toolpath input and its compatibility summary because that output cannot reliably prove the absence of object names, per-STL overrides, or height-range modifiers. Grabber now accepts structured 3MF projects only.
- Moved the public app route from `/3d/apps/gcoder/` to `/3d/apps/grabber/`, while retaining a browser compatibility page at the old route and preserving technical identifiers and localStorage keys.
- Simplified download button labels to the standard format names **JSON**, **CSV**, **Markdown**, and **ZIP**.
- Renamed the public product from **GCODER** to **Grabber** and repositioned it as a 3MF-first print-setup inspector while retaining the existing route, technical identifiers, and saved-session keys.
- Updated GCODER, project, and privacy documentation to describe 3MF object fidelity, G-code limitations, current exports, local persistence, and JSZip usage accurately.
- Renamed the public display name to **GCODER** while retaining stable `gcoder` routes, asset filenames, package identifiers, and legacy `g-coder_*` localStorage keys for compatibility.

## [0.5.0] - 2026-08-15

### Added
- **CSV Export** – New dedicated export button for tabular CSV format with Setting, Value, and Source columns
- **Support for OrcaSlicer .3mf Files** – Parse project settings directly from OrcaSlicer 3MF exports

### Changed
- **Export UI Refactoring** – Split "Export Settings" into two distinct buttons:
  - "Export JSON" – Structured AI-friendly format with file info and actual settings
  - "Export CSV" – Tabular format ideal for spreadsheets and data analysis
- **Improved Table Styling** – Global Settings table now uses consistent column width layout (2fr 1fr) matching Profile and Layer Range tables
- **Removed Redundant Features** – "Detailed Report" button removed (functionality replaced by comprehensive hierarchical table display)

### Fixed
- **Table Column Alignment** – Fixed width inconsistency in Global Settings table; all tables now maintain uniform 2:1 column proportions
- **Cell Overflow** – Added white-space: nowrap and overflow: hidden to prevent table cells from wrapping and breaking grid layout

## [0.4.0] - 2026-02-25

### Added
- **Object-Level Settings Support** – Properly handles `OBJECT_*` prefixed settings from post-processing script injection
- **Improved Documentation** – README now explains object-level settings handling and links to post-processor script

### Fixed
- **Thickness Override Bug** – Thickness calculations no longer override object-level settings (wall layers, top/bottom shells remain accurate)
- **OrcaSlicer Documentation** – Added OrcaSlicer to supported formats list with full feature parity (sparse infill, spiral mode, object-level overrides)
- **Output Formatting Alignment** – Synchronized print time format with Python script:
  - Hours only: "2 Hours" (unchanged)
  - Hours + minutes: "1h 30m" (was "1 Hour 30 Minutes")
  - Minutes only: "45 Minutes" (unchanged)
- **Vase Mode Output** – Removed extra "Top/Bottom: None" message to match Python script exactly

### Technical
- JavaScript object-level settings override logic now matches Python script (gcode_specs.py v2.3+)
- All three slicers (Cura, PrusaSlicer, OrcaSlicer) fully supported with identical accuracy
- Output formatting 100% aligned between Python and JavaScript implementations

## [0.3.0] - 2025-12-20

### Added
- localStorage persistence: Session data survives page refresh
- Restored sessions display "(Restored)" label on filename

### Changed
- Privacy Policy link now points to GitHub repository documentation
- Improved footer styling with subtle underline on hover

## [0.2.0] - 2025-12-20

### Added
- SVG icons to copy and download buttons for improved visual feedback
- Plus icon to "Select G-Code File" upload button
- Inline SVG icons using Material Design icon style
- Privacy Policy document
- Footer link to Privacy Policy

### Changed
- Button styling now includes icons with descriptive labels

## [0.1.0] - 2025-12-19

### Added
- Initial GCODER web app proof of concept
- G-code file upload functionality
- G-code parsing engine supporting Cura and PrusaSlicer formats
- Automatic specification extraction:
  - Print time (human-readable format)
  - Filament weight calculation (1.25g per meter standard)
  - Layer height, nozzle/bed temperatures
  - Infill density and pattern
  - Printer model and slicer detection
- Markdown table output formatted for Printables.com
- Rich text (HTML) clipboard copy for Printables editor compatibility
- Raw markdown clipboard copy
- Markdown file download functionality
- Clean, minimal vanilla HTML/CSS/JavaScript interface
- Responsive design

### Technical
- All processing runs entirely in the browser (no server)
- Uses FileReader API for local file handling
- Implements regex-based G-code comment parsing
- Cross-slicer compatibility (Cura, PrusaSlicer/SuperSlicer)
