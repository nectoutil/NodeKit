---
'@necto-react/hooks': minor
---

Added `useFlattenedChildren`, which flattens a component's children, opening up arrays and fragments, and returns each element with its position (`index`, `isFirst`, `isLast`), a stable `key` and the total `count`. Also exports `flattenChildren`, the plain function it is built on, for use outside components.
