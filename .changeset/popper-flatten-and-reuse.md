---
'@necto/popper': patch
---

Internal restructure with no API changes:

- Source files are flattened out of `core/` and `utils/`.
- The `types` folder now holds type declarations only; the placement and geometry functions moved to `src/placement.ts` and `src/geometry.ts`.
- The generic DOM helpers come from `@necto/dom`, and `clamp` is re-exported from `@necto/math` in place of a local copy.
- The package index uses star exports, with a barrel for the middlewares.
