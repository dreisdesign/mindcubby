# Grabber Design Principles

## Match the Slicer UI When the 3MF Provides the Data

Grabber's readable summary should mirror the slicer's conceptual organization:

- Group multi-plate projects by plate.
- Separate assembly/object settings from individual STL-instance overrides.
- Group indexed material settings by Filament or physical Extruder.
- Align First Layer and Other Layers values as sibling rows.
- Resolve scalar per-object `extruder` values to the corresponding Filament/Extruder profile outside the raw Global Settings table.
- Retain readable labels while keeping exact technical keys available.
- Preserve raw values in JSON/CSV even when the UI uses friendlier labels.
- Use compact tables for repeated project facts, with one row per Filament or physical Extruder.

This improves orientation between the 3MF export, slicer UI, and Grabber output without claiming that every 3MF exposes equivalent metadata.
