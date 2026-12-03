# GCODER

**Extract Slicer Settings from G-code and 3MF Projects**

A lightweight, browser-based tool that extracts effective settings from 3D printer G-code and builds portable, object-specific setup summaries from OrcaSlicer/ElegooSlicer 3MF projects.

🔗 **Live App:** https://dreisdesign.github.io/mindcubby/3d/apps/gcoder/

**Recent Updates:**
- 3MF Setup Handoffs: GCODER maps STL filenames to object overrides and exact height-range modifiers while retaining complete project settings.
- Structured Exports: Export JSON, CSV, a human-readable 3MF Markdown guide, or a ZIP containing the available exports plus the original upload.
- Multi-Extruder Filtering: GCODER now automatically detects which extruders are actually used in your print and filters multi-extruder settings to show only relevant values. For example, if your printer is configured with 3 extruders but your print only uses extruder 1, nozzle_temperature now shows just `200°C` instead of `220, 200, 220`. This makes settings clearer for sharing with humans and AI for troubleshooting.
- PWA & Apple Touch Icon Fix: Added proper `apple-touch-icon.png` and `apple-touch-icon-precomposed` meta tags. Safari dock icon now correctly displays the logo without switching to fallback.

---

## Features

✅ **No Installation Required** – Runs entirely in your browser  
✅ **G-code and 3MF Input** – Parse common slicer G-code or OrcaSlicer/ElegooSlicer 3MF projects
✅ **Multi-Slicer Support** – Works with Cura, PrusaSlicer, SuperSlicer, and OrcaSlicer  
✅ **3MF Object Hierarchy** – View STL filenames, object overrides, height-range modifiers, and global settings
✅ **Multi-Extruder Filtering** – Automatically detects used extruders and shows only relevant settings for cleaner output  
✅ **Portable Exports** – JSON and CSV for every supported input; Markdown and bundled ZIP handoffs for complete 3MF projects
✅ **Exact 3MF Boundaries** – Preserves every original height modifier range and explicit slicer setting
✅ **No Data Upload** – All processing happens locally in your browser  

---

## Supported Specifications

GCODER automatically extracts and formats:

- **Print Time** – Calculated from G-code metadata and converted to human-readable format
- **Filament Used** – Weight in grams (calculated from filament length × 1.25g/m standard)
- **Layer Height** – Precision setting used
- **Wall Thickness** – Number of perimeters
- **Infill Density** – Infill percentage and pattern (e.g., "15% (grid)")
- **Support Material** – Whether supports were used
- **Nozzle Diameter** – Nozzle size specification
- **Printer Model & Vendor** – Detected from G-code metadata
- **Slicer Software** – Cura or PrusaSlicer identification
- **Print Modes** – Spiral vase, adaptive layer height, etc.

---

## How to Use

1. **Visit** https://dreisdesign.github.io/mindcubby/3d/apps/gcoder/
2. **Click** "Select GCODE" and choose a `.gcode` or `.3mf` file
3. **View** the extracted hierarchy. A 3MF includes STL files, object overrides, height-range modifiers, and global settings; G-code shows global/effective data with an explicit 3MF-completeness limitation.
4. **Choose** an export format:
   - **Export JSON** – Download structured settings with source format, object data, mapping notes, and global hierarchy
   - **Export CSV** – Download the visible hierarchy in two-column tabular form
   - **Export MD** – Download a human-readable setup guide for a 3MF source
   - **Export ZIP** – Download JSON, CSV, the 3MF Markdown guide when available, and the exact original upload
5. **Reprocess** – Re-extract settings with current app version (useful after app updates)

---

## 3MF Hierarchy Summary

GCODER can turn OrcaSlicer/ElegooSlicer 3MF project metadata into a concise hierarchy for raw STL files.

After a compatible `.3mf` is loaded, GCODER shows one summary in this order:

1. STL filenames
2. Object-level overrides
3. Object height-range modifiers
4. Global settings (collapsed by default)

For each object, GCODER includes:

- The source STL filename and plate
- Object-level settings that differ from project defaults
- Every original height modifier and its explicit settings
- Every original modifier boundary in slicer order, even when adjacent ranges use identical values
- Any range-to-object association that should be verified before sharing

The filter is intentionally agnostic: only known per-range boilerplate (`extruder` and unchanged `layer_height`) is removed. Explicit non-boilerplate values and unknown slicer/vendor keys are retained, even when they match an object-level default. Values such as `wall_loops`, `sparse_infill_density`, and `top_shell_layers` remain visible by exact technical key as well as readable label.

GCODER reads `Metadata/project_settings.config`, `Metadata/model_settings.config`, and `Metadata/layer_config_ranges.xml`. A plate G-code entry is optional for hierarchy extraction, so project-only 3MF exports work without first slicing to disk.

Range groups are matched with object/part IDs and the physical Z height of each mesh. If a vendor file uses a wrapper ID that differs from the mesh/modifier ID, GCODER prefers the physically plausible object and shows a review note rather than silently relying on list order.

Object names, object overrides, and complete height modifiers are a **3MF-only** guarantee. `.gcode` remains useful for global/effective slicer settings, but G-code cannot reliably preserve the structured per-STL relationships required to reconstruct this hierarchy.

The same 3MF hierarchy powers the on-screen summary and the optional `_SETUP.md` file for sharing in documentation or marketplace descriptions. The Markdown keeps the readable hierarchy first and includes complete global settings in a collapsible section. JSON/CSV retain the same data in structured form for AI-assisted troubleshooting.

Export names retain the uploaded extension, for example `cube.3mf_SETUP.md`, `cube.3mf_SETTINGS.json`, and `cube.gcode_SETTINGS.csv`. **Export ZIP** packages Markdown (for 3MF), JSON, CSV, and the exact original upload together. Because the original file is intentionally not stored in `localStorage`, ZIP export requires re-selecting the source after a page restore.

For handoff, a recipient can either import the original 3MF as a slicer project for the closest direct parity or use the raw STLs plus `_SETUP.md` to recreate the relevant object and height-range settings manually.

Stable route and data identifiers remain unchanged:

- Route: `/3d/apps/gcoder/`
- Asset/package slug: `gcoder`
- Existing persisted session keys: `g-coder_specs`, `g-coder_filename`

---

## Supported Input Formats

- **Cura G-code** – Standard export format
- **PrusaSlicer G-code** – RepRap G-code format
- **SuperSlicer G-code** – PrusaSlicer derivative
- **OrcaSlicer/ElegooSlicer G-code** – Global/effective slicer metadata and limited `OBJECT_*` comments
- **OrcaSlicer/ElegooSlicer `.3mf`** – Full structured support for STL names, per-object overrides, and height-range modifiers

The tool automatically detects the source type and applies the appropriate parser. Complete per-STL object reconstruction is guaranteed only for supported 3MF projects.

---

## Technical Details

### Architecture
- **Frontend Only** – No server required
- **Vanilla JavaScript** – No build framework
- **JSZip** – Reads 3MF archives and creates optional ZIP exports
- **Browser File APIs** – Local `File` and `ArrayBuffer` handling
- **Parser-Specific Extraction** – Regex-based G-code comments and XML/JSON-like 3MF metadata

### How It Works
1. The user selects a `.gcode` or `.3mf` file
2. The browser reads the file locally
3. GCODER extracts G-code comments or reads the 3MF project/model/range metadata
4. 3MF relationships are mapped through object IDs, component links, and physical mesh height
5. The hierarchy can be reviewed and downloaded as JSON, CSV, MD, or ZIP according to source capabilities

### Browser Compatibility
- Chrome/Chromium-based browsers (recommended)
- Firefox
- Safari
- Edge

---

## Key Features

### Structured 3MF Object Settings

For complete per-object reconstruction, use the source `.3mf`. GCODER maps each STL to its object overrides and height-range modifiers.

GCODER can also read limited **`OBJECT_*`** comments from specially prepared G-code. Those comments do not reliably preserve object names or complete range relationships, so they should not be treated as a full replacement for a 3MF:
- Wall layers (perimeters) can be set differently per object
- Top/bottom shell layers respect object-level overrides
- Fuzzy skin and seam position settings are applied per-object
- Thickness calculations never override object-level settings

This is especially useful when working with **OrcaSlicer's model-specific settings**.

### Multi-Extruder Filtering

Modern 3D printers and slicers often configure multiple extruders by default, but most prints only use one or two. GCODER automatically:

1. **Detects Used Extruders** – Scans the G-code for tool-change commands (T0, T1, T2, etc.) to determine which extruders are actually used in your print
2. **Filters Settings Automatically** – Multi-extruder array settings (like `nozzle_temperature`, `filament_type`, `filament_weight`) are filtered to show only values for used extruders
3. **Simplifies Output** – Instead of seeing `220, 200, 220` for three configured extruders, you see only `200` if extruder 1 is the only one used

**Example:**
- **Printer Config:** 3 extruders configured with nozzle temperatures [220°C, 200°C, 220°C]
- **Print Uses:** Only extruder 1 (extruder index 1 = 200°C)
- **GCODER Shows:** `nozzle_temperature: 200°C`

This makes it much clearer when sharing settings with other humans or AI for troubleshooting, eliminating confusion about which settings actually apply to your print.

### Structured Exports and Persistence

JSON includes the source format, an `object_modifiers_complete` flag, extracted object summaries, mapping notes, and the global/profile/layer hierarchy. CSV follows the visible section order, neutralizes spreadsheet formula prefixes, and is intended for quick review in a spreadsheet.

The human-readable Markdown export is intentionally limited to 3MF because a G-code file cannot reliably preserve the per-STL object relationships required for reconstruction.

ZIP export includes the exact original input in addition to JSON, CSV, and Markdown when available. The original `File` is kept only in memory; after a page restore, re-select the source to enable ZIP export.

```json
{
  "source_format": "3mf",
  "object_modifiers_complete": true,
  "objects": [],
  "mapping_warnings": [],
  "hierarchy": {}
}
```

## Example Output

```markdown
# Example Project — 3MF Setup Summary

## STL files

- `example-body.stl` — plate: 1

## Body

### Object overrides

- **Wall Loops** (`wall_loops`): 4

### Object height range modifiers

#### 0.00–2.00 mm

- **Sparse Infill Density** (`sparse_infill_density`): 15%
```

---

## Privacy

GCODER processes uploaded files **locally in your browser**. File contents and generated settings are not sent to a server. Derived parsed settings are stored locally for session restore.

For detailed information about how your data is handled, see the [Privacy Policy](https://github.com/dreisdesign/mindcubby/blob/main/3d/apps/gcoder/PRIVACY.md).

---

## Roadmap

Incomplete ideas and dependencies are tracked in [ROADMAP.md](./ROADMAP.md). Product rename and route work live in the repository-wide [Website Consolidation Plan](../../../docs/planning/website-consolidation/README.md).

---

## Development

### Project Structure
```
3d/apps/gcoder/
├── index.html          # Main app shell and export actions
├── style.css           # Responsive UI styling
├── script.js           # Upload, state, rendering, and export logic
├── print-guide.js      # 3MF hierarchy parser and Markdown generator
├── tests/              # Parser and export tests
├── docs/               # Documentation index and historical brief
├── assets/             # Branding plus tracked historical icon sources
├── ROADMAP.md          # Open ideas and dependencies
├── CHANGELOG.md        # Version history
├── PRIVACY.md          # Local data handling policy
└── README.md           # This file
```

### Running Locally
1. Clone the repository
2. Open `index.html` in your browser, or
3. Use a local server:
   ```bash
   python3 -m http.server 8000
   # Then visit http://localhost:8000/3d/apps/gcoder/
   ```

### Building/Deployment
No build step required. Push to GitHub and GitHub Pages automatically deploys.

---

## Contributing

Found a bug? Want to suggest a feature? Open an issue or reach out!

---

## Related Project

- **[MindCubby 3D tools](../../README.md)** – Parent collection of browser-based 3D utilities

## Naming Compatibility

The current public display name is **GCODER**. The planned user-facing rename to **3MF Reader** is documented separately from technical identifiers. Stable technical identifiers remain `gcoder` until the route migration (including `/3d/apps/gcoder/`, asset filenames, and the package slug), and existing `g-coder_*` localStorage keys are intentionally retained so saved sessions continue to restore.

---

**Made for makers, by makers.**
