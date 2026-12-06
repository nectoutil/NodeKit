---
'@necto-react/hooks': minor
---

Added `useMount`, which runs a function once after the component has mounted, as the counterpart to `useUnmount`. `useCollectionNavigation` now uses it, along with `useUnmount`, `useEventListener` and `useEventCallback`, in place of hand-written effects and callbacks; its behaviour is unchanged.
