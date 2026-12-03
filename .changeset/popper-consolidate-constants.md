---
'@necto-react/popper': patch
---

Consolidate the package's constants into a single `src/constants.ts`. `ARROW_NAME`, `PORTAL_NAME` and `PORTAL_ROOT_ID` previously lived in separate per-component files. They also keep their literal types now instead of being widened to `string`. No runtime behaviour changes.
