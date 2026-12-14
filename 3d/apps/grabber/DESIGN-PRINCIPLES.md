# Grabber Design Principles

## Match the Slicer UI When the 3MF Provides the Data

Grabber's readable summary should mirror the slicer's conceptual organization:

- Group multi-plate projects by plate.
- When the 3MF provides a plate preview, show it beside the plate's object hierarchy for visual grounding.
- Organize Plate results by slicer object ordinal, then expose Assembly/STL instances beneath the Assembly object.
- Treat STL source filenames as provenance or instance detail, not as the primary object hierarchy.
- Separate assembly/object settings from individual STL-instance overrides.
- Group indexed material settings by Filament or physical Extruder.
- Align First Layer and Other Layers values as sibling rows.
- Resolve scalar per-object `extruder` values to the corresponding Filament/Extruder profile outside the raw Global Settings table.
- Retain readable labels while keeping exact technical keys available.
- Preserve raw values in JSON/CSV even when the UI uses friendlier labels.
- Use compact tables for repeated project facts, with one row per Filament or physical Extruder.
- Keep Project Details limited to project facts and place filament identity and color in a separate Filament table.
- Show filament color as a filled table cell plus its exact hex value; never rely on color alone.
- Provide a plain-text jump nav for the result's major sections and only show profile links when that group contains changes.
- Keep a single semantic outline: H2 for project-level sections, H3 for plates/profile groups/objects, H4 for object sections, and H5-H6 for modifier details.

This improves orientation between the 3MF export, slicer UI, and Grabber output without claiming that every 3MF exposes equivalent metadata.
