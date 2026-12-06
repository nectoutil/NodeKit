---
'@necto-react/types': minor
---

`SelectionManager` has a new optional `disallowEmptySelection` field. `useCollectionNavigation` uses it as the default for its own `disallowEmptySelection` option when a selection manager is passed in, so the rule only has to be given once.
