# Posts for Pause

A static collection of mindfulness and reflection pages by Dan Reis.

## Runtime Structure

- `index.html` — shuffled entry experience
- `all.html` — complete collection
- Individual `*.html` files — directly addressable posts
- `images/` — post artwork
- `js/shuffle.js` — random-post behavior

## Important Migration Constraint

Individual HTML filenames are public deep links. Website route migration must preserve the complete child path, including `all.html` and each post page.

## Legacy Domain

The legacy `postsforpause.com` root currently redirects, but deep paths still serve duplicate pages from the retained folder in the separate `danrtzaq` repository. That folder must not be archived or moved until a catch-all redirect is deployed or the domain-expiry outcome is explicitly accepted.

## Documentation

- [ROADMAP](./ROADMAP.md)
