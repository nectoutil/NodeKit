---
'@necto/dom': minor
---

Add three layout helpers, moved out of `@necto/popper` so other packages can use them:

- `getOffsetParent(element)`: the element an absolutely positioned element is placed relative to.
- `isContainingBlock(element)`: whether an element's CSS (`transform`, `filter`, `contain: paint` and so on) creates a containing block.
- `getScrollAncestors(element)`: the ancestors that can scroll or clip an element, followed by its window.
