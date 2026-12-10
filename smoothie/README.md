# Smoothie Documentation

Smoothie documentation uses a shared, zero-build layout and navigation pattern.

## Standard Documentation Page

Use `labs-page-layout` rather than recreating a page header:

```html
<script type="module">
  import '/libs/smoothie-design-system/v3.0/src/components/labs-page-layout.js';
</script>

<labs-page-layout title="Page title" subtitle="Short description">
  <div>Page content</div>
</labs-page-layout>
```

`labs-page-layout` provides:

- the responsive `labs-top-nav`
- page title and subtitle
- a wide, responsive content container
- breadcrumbs when supplied in the `breadcrumbs` slot
- dynamic theme and appearance controls
- the standard MindCubby copyright

The reusable starter is [_templates/template-boiler-plate-03.html](../_templates/template-boiler-plate-03.html).

For pages outside the `/smoothie/` directory, set `nav-root-href="/smoothie/"`.
The `back-href` attribute remains a compatibility fallback for older callers.

## Hub Previews

Category hub pages use iframes as visual previews only:

- previews do not receive pointer or keyboard input
- iframe scrolling is disabled
- preview navigation and “Open” links are hidden
- users open documentation through the link in the parent card

Keep the preview frame behavior in `hub.css` and `hub.js`.

## Navigation

Use `labs-top-nav` for Smoothie category hubs. Its section links use the existing transparent button variant, and it switches to the existing mobile menu only when the measured content no longer fits.

The linked Smoothie SVG is the home affordance. Page headings belong in the main content, not inside the top navigation.

`labs-top-nav` supports `title`, `root-href`, and `active` attributes. The active value is one of `tokens`, `foundations`, `components`, `patterns`, or `templates`.

## Dynamic Appearance Controls

Use `labs-appearance-controls` as a single responsive unit. It progressively renders:

- a settings overflow below 120px
- icon-only theme/appearance controls from 120–419px
- full-label controls at 420px and above

Optional leading navigation actions belong in the `before` slot. Add `leading-actions` so the appearance controls keep the overflow state until the combined action group has enough room. Primary content actions remain filled, navigation actions use the outlined secondary variant, and theme/appearance controls remain visually subordinate utility controls:

```html
<labs-appearance-controls leading-actions>
  <div slot="before">
    <a href="#about">
      <labs-button variant="secondary" size="small">About</labs-button>
    </a>
    <a href="/apps/">
      <labs-button variant="secondary" size="small">
        <labs-icon slot="icon-left" name="apps"></labs-icon>
        <span>All Apps</span>
      </labs-button>
    </a>
  </div>
  <div slot="overflow-actions">
    <a href="#about">
      <labs-button variant="secondary-left" size="large" fullwidth>
        <labs-icon slot="icon-left" name="info"></labs-icon>
        About
      </labs-button>
    </a>
    <a href="/apps/">
      <labs-button variant="secondary-left" size="large" fullwidth>
        <labs-icon slot="icon-left" name="apps"></labs-icon>
        All Apps
      </labs-button>
    </a>
  </div>
</labs-appearance-controls>
```

The `overflow-actions` slot mirrors the leading navigation actions inside the compact menu. Modal actions use the same secondary, large, full-width treatment. Interactive controls retain a 44×44px minimum target even when their visual labels collapse.
