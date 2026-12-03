# GCODER - Project Brief & Acceptance Criteria

> **ARCHIVED / HISTORICAL**
> This initial brief is retained for context. Current behavior and scope are defined in the [README](../../README.md), [ROADMAP](../../ROADMAP.md), and website-consolidation plan.

## 1. Project Overview
**App Name:** GCODER
**Purpose:** A browser-based tool that extracts effective settings from G-code and generates portable setup guides from OrcaSlicer/ElegooSlicer 3MF projects.
**Platform:** Web (Hosted on GitHub Pages)
**Tech Stack:** Vanilla HTML, CSS, and JavaScript with JSZip for 3MF archives and ZIP exports.

## 2. Problem Statement
Slicer projects contain useful print settings in formats that are difficult to review, compare, or share alongside raw STL files. GCODER turns supported inputs into a reviewable hierarchy and portable exports without uploading the files.

## 3. Current Functionality
GCODER processes supported files entirely in the browser and never sends uploaded contents to a server.

### Key Features
1. **File Input:** Select a local `.gcode` or `.3mf` file.
2. **G-code Parsing:** JavaScript extracts:
   - Print Time (converted to Human Readable)
   - Filament Used (Weight in g, Length in m)
   - Layer Height
   - Nozzle/Bed Temps
   - Infill & Perimeters
   - Printer Model/Slicer info
3. **3MF Parsing:** Read project settings, model relationships, and layer-range definitions to produce:
   - STL filenames
   - Per-STL object overrides
   - Exact per-object height-range modifiers
   - Complete global settings
4. **Output Display:** A minimal hierarchy ordered from STLs to object settings, range modifiers, and global settings.
5. **Export Actions:**
   - **Export JSON:** Structured source, object, and global data.
   - **Export CSV:** The visible hierarchy in tabular form.
   - **Export MD:** Human-readable reconstruction instructions for 3MF sources.
   - **Export ZIP:** Available exports plus the exact original upload.

## 4. Acceptance Criteria

### AC1: Input Parsing
- [x] System accepts supported `.gcode` files and OrcaSlicer/ElegooSlicer `.3mf` projects.
- [x] G-code mode extracts print metadata and effective settings.
- [x] 3MF mode preserves named STLs, object overrides, and all original modifier boundaries.
- [x] G-code mode clearly reports that object-level reconstruction is incomplete.

### AC2: User Interface
- [x] UI uses one upload action, a structured result area, and source-capability-aware exports.
- [x] No external CSS frameworks are used.
- [x] Mobile layouts avoid action-row and result overflow.

### AC3: Output
- [x] JSON and CSV follow the displayed hierarchy.
- [x] Markdown is generated only when a 3MF can support complete object/range reconstruction.
- [x] ZIP exports contain the original upload and all source-appropriate derived files.
- [x] Export filenames retain the original input extension.

### AC4: Safety and Privacy
- [x] Imported values are escaped before rendering.
- [x] Restored localStorage payloads are validated and malformed state is cleared.
- [x] CSV formula-leading values are neutralized.
- [x] Original uploaded bytes are not persisted across a refresh.

## 5. Technical Constraints
- **Static Structure:** Plain HTML/CSS/JavaScript files are deployable directly through GitHub Pages.
- **No Backend:** All processing must happen in the client browser using browser file APIs.
- **Agnostic 3MF Filtering:** Preserve unknown vendor settings and remove only known range boilerplate.

## 6. Future Scope (Post-POC)
- Drag and drop support.
- Batch processing.
- Additional 3MF layouts outside OrcaSlicer/ElegooSlicer conventions.
- Optional copy-as-Markdown workflow for quick pasting.
