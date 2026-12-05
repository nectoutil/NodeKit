---
'@necto/mergers': minor
---

`mergeRefs` no longer depends on React. It now also writes to refs that hold their value in `value`, as Vue's refs do, alongside function refs and refs that use `current`, and it always returns a function ref, which both React and Vue accept. The `react` peer dependency is removed, and the ref types (`RefCallback`, `CurrentRef`, `ValueRef`, `MergeableRef`) are exported from the package.

A single ref object passed on its own is now wrapped in a function instead of being returned as it is.
