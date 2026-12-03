---
'@necto-react/popper': patch
'@necto-react/components': patch
'@necto-react/hooks': patch
'@necto/dom': patch
'@necto/state': patch
'@necto/cookie': patch
'@necto/idb': patch
---

Standardize internal identifiers on the `_necto:<package>-<thing>` format. Data attributes keep the `data-necto-*` form.

- `@necto-react/popper`: portal ids are now `_necto:popper-portal-<id>`, the shared root carries `data-necto-popper-portal-root`, and role ids use the `_necto:popper` prefix.
- `@necto-react/components`: the default portal root id is now `_necto:portal-root`.
- `@necto-react/hooks`: the press style tag id is now `_necto:pressable`.
- `@necto/dom`: the theme transition style id is now `_necto:theme-transition`, and injected style markers are `_necto:style-<id>`.
- `@necto/state`: state keys are now `_necto:state-<n>`.
- `@necto/cookie`, `@necto/idb`: broadcast channels are now `_necto:cookie` and `_necto:idb`. Tabs running an older version will not receive cross-tab updates from tabs on this version.
