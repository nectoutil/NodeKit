---
'@necto/popper': minor
---

Stop re-exporting other packages' code. `clamp`, `isNode`, `getOwnerWindow`, `getOwnerDocument` and `getContainmentRect` are no longer exported from `@necto/popper`. Import `clamp` from `@necto/math` and the rest from `@necto/dom`.
