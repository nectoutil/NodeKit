---
'@necto-react/hooks': minor
---

Added two hooks for building keyboard-navigable collections with `useCollectionNavigation`. `useSingleSelection` builds the selection manager for a collection in which at most one item is selected, controlled or uncontrolled, with disabled keys and focus tracking. `useDOMKeyboardDelegate` builds a keyboard delegate from the items found inside an element, in DOM order, skipping disabled items and supporting search by text. `useSingleSelection` supports clearing the selection, reporting `null`, unless `disallowEmptySelection` is set.
