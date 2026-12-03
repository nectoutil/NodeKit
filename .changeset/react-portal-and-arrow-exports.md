---
'@necto-react/components': minor
'@necto-react/popper': minor
---

`@necto-react/components`: export `Portal` and `PortalProps` under the `NectoPortal` and `NectoPortalProps` aliases as well.

`@necto-react/popper`:

- `Portal` now renders through the `Portal` component from `@necto-react/components` instead of calling `createPortal` itself.
- The `Arrow` alias is renamed from `PopperArrow` to `NectoArrow`. Import `Arrow` or `NectoArrow` in place of `PopperArrow`.
