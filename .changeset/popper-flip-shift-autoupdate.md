---
'@necto/popper': patch
---

Fix positioning bugs that left floating elements over their reference or detached from it:

- `flip` measured the floating element at the origin instead of its computed position, so it never flipped. It now measures the real position and flips at most once per computation.
- `flip` and `shift` compared page coordinates against a viewport boundary, which reported false overflow on a scrolled page. Positions are now converted to viewport coordinates first.
- A placement reset now re-runs the whole middleware pipeline, so `offset` is kept after a flip instead of being dropped.
- `autoUpdate` now detects the reference moving within the viewport (layout shifts), not only scroll and resize.
- `autoPlacement` gave every candidate the same score, so it could not choose between them. It now measures each candidate where it would be placed, and prefers the current placement, then the opposite side, when several fit equally well.
- `hide` with the `escaped` strategy was inverted and measured the unpositioned element. It now reports a floating element that lies entirely outside the boundary.
- `size` mixed page and viewport coordinates and ignored the `boundary` option. Available width and height are now measured against the configured boundary, and are correct on a scrolled page.
- Middleware receive `middlewareData` from the middleware that ran before them.
