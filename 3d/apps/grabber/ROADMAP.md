# Grabber Roadmap

**Status:** Product rename and route migration are tracked in the [MindCubby Master Plan](../../../docs/planning/README.md), not here.

## Idea

- Copy the generated Markdown directly to the clipboard.
- Add drag-and-drop file selection.
- Support multiple-file/batch processing.
- Compare settings across two or more files, highlighting matching, different, missing, and unsupported values.
- Support additional 3MF project layouts outside current Bambu/Elegoo/Orca conventions.
- Add reusable export templates or presets.
- Evaluate Printables integration only after the publishing/privacy model is defined.

## Needs Design

- How users should batch multiple source files into one or several exports.
- Whether comparison is supported only within one slicer/project family or across multiple structured 3MF layouts.
- How project settings, STL/object settings, and height-range modifiers should be matched and displayed across files.
- Whether objects with different filenames or orders need automatic matching, manual pairing, or both.
- Whether comparison output should support on-screen review only or dedicated CSV, JSON, and Markdown exports.
- Whether template customization should be global, project-specific, or export-time only.

## Validation

Completed parser or export work belongs in [CHANGELOG.md](./CHANGELOG.md). Update this roadmap when an idea gains requirements, dependencies, or testable behavior.
