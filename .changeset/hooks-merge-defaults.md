---
'@necto-react/hooks': patch
---

`useCollectionNavigation`, `useLongPress` and `useHoverGroup` now fill in their default options with `mergeDefaults` from `@necto/mergers`, and the `defu` dependency is removed. An option passed as `null` is now kept as `null` instead of being replaced by its default.
