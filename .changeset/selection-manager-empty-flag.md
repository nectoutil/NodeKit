---
'@necto-react/types': minor
'@necto-react/hooks': patch
---

`SelectionManager` has a new optional `disallowEmptySelection` field. `useSingleSelection` sets it, and `useCollectionNavigation` now uses it as the default for its own `disallowEmptySelection` option, so the rule only has to be given once. Passing the option to `useCollectionNavigation` still overrides it.
