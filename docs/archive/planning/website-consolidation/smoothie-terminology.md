# Website Consolidation — Smoothie Terminology

> **ARCHIVED / HISTORICAL**
> Current status and next steps are in the [MindCubby Master Plan](../../../planning/README.md).

**Status:** Planning  
**Parent plan:** [Website consolidation overview](./README.md)

## Recommendation

Remove “Labs” from public-facing category and product copy, but keep the internal `labs-*` compatibility namespace in Smoothie v3.

## Why

The repository currently registers 44 `labs-*` custom elements with hundreds of references across:

- Custom-element definitions
- Filenames and module imports
- Shadow DOM markup
- DOM queries and selectors
- HTML integrations
- Portal identifiers and tests/documentation

A bulk rename would be an API migration, not terminology cleanup.

## Consolidation Actions

- Change **Labs Apps** to **Productivity Apps** or **Apps** in public catalog copy.
- Describe the design system as **Smoothie** where the system is the subject.
- Use neutral product wording in README and marketing copy.
- Keep `labs-*` in source as a documented v3 compatibility namespace.

## Future Smoothie Major-Version Plan

If the internal namespace is ever retired:

1. Introduce `smoothie-*` modules and aliases alongside `labs-*`.
2. Register guarded aliases so both tag names work.
3. Migrate internal consumers and examples incrementally.
4. Add tests for old/new registration coexistence.
5. Keep `labs-*` aliases for a defined compatibility window.
6. Remove legacy aliases only in a major Smoothie release.

Do not combine this future v4 work with the URL migration.
