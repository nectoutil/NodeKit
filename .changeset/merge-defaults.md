---
'@necto/mergers': minor
---

Added `mergeDefaults`, which fills in the keys an object is missing from a set of defaults. Only absent and `undefined` keys are filled; `null`, `0`, `false` and `''` are kept. Nested objects and arrays are not merged. The defaults are type-checked against the object, and every key that has a default is non-optional in the result. Also exports the `DefaultsFor` and `WithDefaults` types.
