# Grabber

**Inspect, Explain, and Export 3MF Print Setups**

A local-first, browser-based tool that turns OrcaSlicer/ElegooSlicer 3MF projects into portable setup summaries: STL relationships, per-object settings, height-range modifiers, profile modifications, and project settings. It also reads G-code as a compatibility format for global/effective settings, with clear limitations around object reconstruction.

🔗 **Live App:** https://dreisdesign.github.io/mindcubby/3d/apps/gcoder/

**Recent Updates:**
- 3D App Navigation: The native 3×3 apps control switches among Grabber, Rotater, Spooler, All Apps, and MindCubby Home.
- 3MF Setup Handoffs: Grabber maps STL filenames to per-object settings and exact height-range modifiers while retaining complete project settings.
- Profile Modifications: Exposes Process, Filament, and Printer values that differ from the selected slicer profile, while clearly noting that baseline values are not embedded in the 3MF.
- Structured Exports: Export JSON, CSV, a human-readable 3MF Markdown guide, or a ZIP containing the available exports plus the original upload.
- Multi-Extruder Filtering: Grabber automatically detects which extruders are actually used in your print and filters multi-extruder settings to show only relevant values. For example, if your printer is configured with 3 extruders but your print only uses extruder 1, nozzle_temperature now shows just `200°C` instead of `220, 200, 220`. This makes settings clearer for sharing with humans and AI for troubleshooting.
- PWA & Apple Touch Icon Fix: Added proper `apple-touch-icon.png` and `apple-touch-icon-precomposed` meta tags. Safari dock icon now correctly displays the logo without switching to fallback.

---

## Features

- ✅ **3MF Setup Inspector** – Review STL files, object relationships, overrides, and height-range modifiers
- ✅ **Profile Difference Summary** – Identify Process, Filament, and Printer values changed from the selected profile
- ✅ **Portable Exports** – JSON and CSV for supported inputs; Markdown and bundled ZIP handoffs for 3MF projects
- ✅ **Exact 3MF Boundaries** – Preserve every original height modifier range and explicit slicer setting
- ✅ **Complete Project Context** – Retain vendor-specific and unknown settings rather than reducing output to a fixed allow-list
- ✅ **No Installation Required** – Runs entirely in the browser
- ✅ **No Data Upload** – All processing happens locally
- ✅ **G-code Compatibility** – Read common slicer G-code for global/effective settings, without claiming 3MF-level object fidelity

---

## Extracted 3MF Information

For compatible OrcaSlicer/ElegooSlicer projects, Grabber extracts and formats:

- **STL/Object Mapping** – Source filenames, object names, plates, and range associations
- **Object Settings** – Values assigned specifically to an object
- **Height-Range Modifiers** – Exact boundaries and settings preserved in slicer order
- **Profile Modifications** – Changed Process, Filament, and Printer keys with their current values
- **Project Context** – Printer, material, layer height, nozzle, slicer, and referenced defaults
- **Global Settings** – Complete project configuration, including unknown/vendor-specific keys

The 3MF stores which profile values changed and their current values. It does **not** store the original profile baseline, so Grabber does not invent “before → after” comparisons.

G-code compatibility still exposes useful effective values such as print time, filament usage, layer height, wall/infill settings, printer metadata, and slicer mode. Those values are less structured than the equivalent 3MF project data.

---

## How to Use

1. **Visit** https://dreisdesign.github.io/mindcubby/3d/apps/gcoder/
2. **Choose a file** – Prefer a `.3mf` project for the complete structured workflow; `.gcode` remains available as a compatibility input
3. **Review the summary** – A 3MF can show STL files, object assignments/overrides, height-range modifiers, profile modifications, and global settings. G-code is limited to effective/global data.
4. **Choose a download format:**
   - **JSON** – Download structured settings with source format, object data, mapping notes, and global hierarchy
   - **CSV** – Download the visible hierarchy in two-column tabular form
   - **Markdown** – Download a human-readable reconstruction/setup guide for a 3MF source
   - **ZIP** – Download JSON, CSV, the 3MF Markdown guide when available, and the exact original upload
5. **Reprocess** – Re-extract settings with current app version (useful after app updates)

---

## 3MF Hierarchy Summary

Grabber can turn OrcaSlicer/ElegooSlicer 3MF project metadata into a concise hierarchy for raw STL files.

After a compatible `.3mf` is loaded, Grabber shows one summary in this order:

1. STL filenames
2. Object-level overrides
3. Object height-range modifiers
4. Process, Filament, and Printer profile modifications
5. Global settings (collapsed by default)

For each object, Grabber includes:

- The source STL filename and plate
- Object-level settings that differ from project defaults
- Every original height modifier and its explicit settings
- Every original modifier boundary in slicer order, even when adjacent ranges use identical values
- Any range-to-object association that should be verified before sharing

The filter is intentionally agnostic: only known per-range boilerplate (`extruder` and unchanged `layer_height`) is removed. Explicit non-boilerplate values and unknown slicer/vendor keys are retained, even when they match an object-level default. Values such as `wall_loops`, `sparse_infill_density`, and `top_shell_layers` remain visible by exact technical key as well as readable label.

Grabber reads `Metadata/project_settings.config`, `Metadata/model_settings.config`, and `Metadata/layer_config_ranges.xml`. A plate G-code entry is optional for hierarchy extraction, so project-only 3MF exports work without first slicing to disk.

Range groups are matched with object/part IDs and the physical Z height of each mesh. If a vendor file uses a wrapper ID that differs from the mesh/modifier ID, Grabber prefers the physically plausible object and shows a review note rather than silently relying on list order.

Object names, object overrides, and complete height modifiers are a **3MF-only** guarantee. `.gcode` remains useful for global/effective slicer settings, but G-code cannot reliably preserve the structured per-STL relationships required to reconstruct this hierarchy.

The same 3MF hierarchy powers the on-screen summary and the optional `_SETUP.md` file for sharing in documentation, troubleshooting, or marketplace descriptions. Markdown keeps the readable hierarchy first and includes complete global settings. JSON/CSV retain the same data in structured form for automation and AI-assisted troubleshooting.

Download names retain the uploaded extension, for example `cube.3mf_SETUP.md`, `cube.3mf_SETTINGS.json`, and `cube.gcode_SETTINGS.csv`. **ZIP** packages Markdown (for 3MF), JSON, CSV, and the exact original upload together. Because the original file is intentionally not stored in `localStorage`, ZIP download requires re-selecting the source after a page restore.

For handoff, a recipient can either import the original 3MF as a slicer project for the closest direct parity or use the raw STLs plus `_SETUP.md` to recreate the relevant object and height-range settings manually.

Stable route and data identifiers remain unchanged:

- Route: `/3d/apps/gcoder/`
- Asset/package slug: `gcoder`
- Existing persisted session keys: `g-coder_specs`, `g-coder_filename`

---

## Supported Input Formats

- **OrcaSlicer/ElegooSlicer `.3mf`** – Primary format with structured support for STL names, per-object settings, profile modifications, and height-range modifiers
- **Cura G-code** – Standard export format
- **PrusaSlicer G-code** – RepRap G-code format
- **SuperSlicer G-code** – PrusaSlicer derivative
- **OrcaSlicer/ElegooSlicer G-code** – Global/effective slicer metadata and limited `OBJECT_*` comments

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
1. The user selects a `.3mf` project or compatibility `.gcode` file
2. The browser reads the file locally
3. Grabber reads the 3MF project/model/range metadata or extracts G-code comments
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

For complete per-object reconstruction, use the source `.3mf`. Grabber maps each STL to its object overrides and height-range modifiers.

Grabber can also read limited **`OBJECT_*`** comments from specially prepared G-code. Those comments do not reliably preserve object names or complete range relationships, so they should not be treated as a full replacement for a 3MF:
- Wall layers (perimeters) can be set differently per object
- Top/bottom shell layers respect object-level overrides
- Fuzzy skin and seam position settings are applied per-object
- Thickness calculations never override object-level settings

This is especially useful when working with **OrcaSlicer's model-specific settings**.

### Multi-Extruder Filtering

Modern 3D printers and slicers often configure multiple extruders by default, but most prints only use one or two. Grabber automatically:

1. **Detects Used Extruders** – Scans the G-code for tool-change commands (T0, T1, T2, etc.) to determine which extruders are actually used in your print
2. **Filters Settings Automatically** – Multi-extruder array settings (like `nozzle_temperature`, `filament_type`, `filament_weight`) are filtered to show only values for used extruders
3. **Simplifies Output** – Instead of seeing `220, 200, 220` for three configured extruders, you see only `200` if extruder 1 is the only one used

**Example:**
- **Printer Config:** 3 extruders configured with nozzle temperatures [220°C, 200°C, 220°C]
- **Print Uses:** Only extruder 1 (extruder index 1 = 200°C)
- **Grabber Shows:** `nozzle_temperature: 200°C`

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

Grabber processes uploaded files **locally in your browser**. File contents and generated settings are not sent to a server. Derived parsed settings are stored locally for session restore.

For detailed information about how your data is handled, see the [Privacy Policy](https://github.com/dreisdesign/mindcubby/blob/main/3d/apps/gcoder/PRIVACY.md).

---

## Roadmap

Incomplete ideas and dependencies are tracked in [ROADMAP.md](./ROADMAP.md). Product rename and route work live in the repository-wide [MindCubby Master Plan](../../../docs/planning/README.md).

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

The current public display name is **Grabber**. Stable technical identifiers remain `gcoder` until the route migration (including `/3d/apps/gcoder/`, asset filenames, and the package name), and existing `g-coder_*` localStorage keys are intentionally retained so saved sessions continue to restore. A future canonical slug may use `grabber` without requiring a parser or storage migration.

---

**Made for makers, by makers.**
