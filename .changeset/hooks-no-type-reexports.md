---
'@necto-react/hooks': minor
---

`@necto-react/hooks` no longer re-exports `KeyboardDelegate`, `SelectionManager`, `SelectionMode` and `FocusStrategy`. Import `KeyboardDelegate` from `@necto/types`, and the other three from `@necto-react/types`, which is where they are defined.
