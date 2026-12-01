# GCODER

**Generate Printables Specifications from G-Code Files**

A lightweight, browser-based tool that automatically extracts print specifications from 3D printer G-code files and formats them as ready-to-paste Markdown tables for Printables.com listings.

🔗 **Live App:** https://dreisdesign.github.io/mindcubby/3d/apps/gcoder/

**Recent Updates:**
- Multi-Extruder Filtering: GCODER now automatically detects which extruders are actually used in your print and filters multi-extruder settings to show only relevant values. For example, if your printer is configured with 3 extruders but your print only uses extruder 1, nozzle_temperature now shows just `200°C` instead of `220, 200, 220`. This makes settings clearer for sharing with humans and AI for troubleshooting.
- PWA & Apple Touch Icon Fix: Added proper `apple-touch-icon.png` and `apple-touch-icon-precomposed` meta tags. Safari dock icon now correctly displays the logo without switching to fallback.

---

## Features

✅ **No Installation Required** – Runs entirely in your browser  
✅ **Fast Processing** – Parse G-code files instantly  
✅ **Multi-Slicer Support** – Works with Cura, PrusaSlicer, SuperSlicer, and OrcaSlicer  
✅ **Hierarchical Settings Tables** – View Global, Profile, and Layer Range settings with consistent column formatting  
✅ **Multi-Extruder Filtering** – Automatically detects used extruders and shows only relevant settings for cleaner output  
✅ **Multiple Export Formats** – JSON, CSV, and Markdown table exports  
✅ **Object-Level Overrides** – Correctly handles per-object settings from post-processing scripts  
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
3. **View** extracted specifications with hierarchical tables organized by category
4. **Choose** an export format:
   - **Export JSON** – Download structured JSON with file info, actual settings, and print parameters (ideal for AI processing and archiving)
   - **Export CSV** – Download tabular CSV with three columns: Setting, Value, and Source (ideal for spreadsheets and data analysis)
   - **Download .md** – Export as Markdown table (for Printables.com listings)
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

The on-screen summary is duplicated as a `_SETUP.md` file for sharing in documentation or marketplace descriptions. The Markdown keeps the readable hierarchy first and includes complete global settings in a collapsible section. JSON/CSV retain the same data in structured form for AI-assisted troubleshooting.

Export names retain the uploaded extension, for example `cube.3mf_SETUP.md`, `cube.3mf_SETTINGS.json`, and `cube.gcode_SETTINGS.csv`. **Export ZIP** packages Markdown (for 3MF), JSON, CSV, and the exact original upload together. Because the original file is intentionally not stored in `localStorage`, ZIP export requires re-selecting the source after a page restore.

For handoff, a recipient can either import the original 3MF as a slicer project for the closest direct parity or use the raw STLs plus `_SETUP.md` to recreate the relevant object and height-range settings manually.

Stable route and data identifiers remain unchanged:

- Route: `/3d/apps/gcoder/`
- Asset/package slug: `gcoder`
- Existing persisted session keys: `g-coder_specs`, `g-coder_filename`

---

## Supported G-Code Formats

- **Cura** – Standard export format
- **PrusaSlicer** – RepRap G-code format
- **SuperSlicer** – PrusaSlicer derivative
- **OrcaSlicer/ElegooSlicer `.3mf`** – Full structured support for STL names, per-object overrides, and height-range modifiers

The tool automatically detects the slicer and parses the appropriate metadata comments.

---

## Technical Details

### Architecture
- **Frontend Only** – No server required
- **Vanilla JavaScript** – No build framework; JSZip is used only to read 3MF archives
- **FileReader API** – Secure local file handling
- **Regex-Based Parsing** – Efficient G-code comment extraction

### How It Works
1. User selects a G-code file from their computer
2. Browser reads the file using FileReader API
3. JavaScript parses G-code comments using regex patterns
4. Specifications are extracted and formatted into Markdown
5. User can copy or download the result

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

### Extraction Verification & Cross-Checking

GCODER includes a built-in **verification system** to ensure extraction accuracy:

- **Verification Summary** – Shows total settings extracted and any discrepancies detected
- **Raw G-Code Pairing** – Each extracted setting includes the original G-code comment line for manual verification
- **Computed vs. Extracted** – Yellow highlighting shows when a value differs from its source
- **Multiple Export Formats** – Export as Full JSON (with verification log), Pure JSON, Pure G-Code, or visual Comparison

The **Full JSON export** is designed for easy cross-checking:
```json
{
  "verification_log": {
    "summary": {
      "total_settings_extracted": 615,
      "settings_with_differences": 0
    },
    "settings": {
      "wall_loops": {
        "extracted_gcode_line": "; wall_loops = 2",
        "extracted_value": "2",
        "computed_final_value": "2",
        "has_difference": false
      }
    }
  }
}
```

## Example Output

```markdown
## Print Specifications

| Specification | Value |
|---|---|
| Estimated Print Time | 2 Hours 15 Minutes |
| Filament Used | 47.3 g |
| Layer Height | 0.20 mm |
| Wall Thickness | 2 perimeters |
| Infill Density | 15% (grid) |
| Supports Required | No |
| Nozzle Diameter | 0.40 mm |

## Settings Used

- **This Print:** PETG • 0.40mm • 235°C Nozzle • 60°C Bed

## Print Notes

- Optimized for **Ender 3 V2** by **Creality** with **BLTouch** bed leveling
- Uses off-print purge line to prevent nozzle blobs
- Exported from **Cura**
- ⚠️ **Adjust temperatures +/-5C** if experiencing adhesion or stringing issues
- Recommended: Test on a small print first before large jobs
```

---

## Privacy

GCODER processes all files **locally in your browser**. No data is sent to any server. Your G-code files never leave your computer.

For detailed information about how your data is handled, see the [Privacy Policy](https://github.com/dreisdesign/mindcubby/blob/main/3d/apps/gcoder/PRIVACY.md).

---

## Future Roadmap

- [ ] Drag-and-drop file support
- [ ] Batch processing (multiple files at once)
- [ ] Additional 3MF layouts outside Orca/Elegoo project conventions
- [ ] Custom template editor for output formatting
- [ ] Preset management for different printer profiles
- [ ] Integration with Printables API

---

## Development

### Project Structure
```
3d/apps/gcoder/
├── index.html       # Main HTML template
├── style.css        # Vanilla CSS styling
├── script.js        # G-code parsing and UI logic
├── CHANGELOG.md     # Version history
└── README.md        # This file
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

## License

See [LICENSE](../../LICENSE) in the repository root.

---

## Related Projects

- **[MindCubby-3D](../../)** – Parent repository with 3D printing automation workflows
- **[gcode_specs.py](../../MINDCUBBY-3D/scripts/gcode_specs.py)** – Original Python script (command-line version with identical parsing logic)
- **[orcaslicer-postprocess-inject-object-settings.py](../../MINDCUBBY-3D/scripts/orcaslicer-postprocess-inject-object-settings.py)** – Post-processor that injects object-level settings into G-code (generates OBJECT_* comments that GCODER properly handles)

## Naming Compatibility

The public display name is **GCODER**. Stable technical identifiers remain `gcoder` (including `/3d/apps/gcoder/`, asset filenames, and the package slug). Existing `g-coder_*` localStorage keys are intentionally retained so saved sessions continue to restore.

---

**Made for makers, by makers.**
