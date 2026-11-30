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
