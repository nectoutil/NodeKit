# @necto/cookie

## 1.1.7

### Patch Changes

- @necto/dom@1.15.1

## 1.1.6

### Patch Changes

- Updated dependencies [dc4be1d]
  - @necto/dom@1.15.0

## 1.1.5

### Patch Changes

- Updated dependencies [64d90e6]
- Updated dependencies [64d90e6]
  - @necto/constants@2.3.0
  - @necto/dom@1.14.1
  - @necto/strings@1.10.2

## 1.1.4

### Patch Changes

- 3247be7: Standardize internal identifiers on the `_necto:<package>-<thing>` format. Data attributes keep the `data-necto-*` form.

  - `@necto-react/popper`: portal ids are now `_necto:popper-portal-<id>`, the shared root carries `data-necto-popper-portal-root`, and role ids use the `_necto:popper` prefix.
  - `@necto-react/components`: the default portal root id is now `_necto:portal-root`.
  - `@necto-react/hooks`: the press style tag id is now `_necto:pressable`.
  - `@necto/dom`: the theme transition style id is now `_necto:theme-transition`, and injected style markers are `_necto:style-<id>`.
  - `@necto/state`: state keys are now `_necto:state-<n>`.
  - `@necto/cookie`, `@necto/idb`: broadcast channels are now `_necto:cookie` and `_necto:idb`. Tabs running an older version will not receive cross-tab updates from tabs on this version.

- Updated dependencies [3247be7]
- Updated dependencies [3247be7]
- Updated dependencies [3247be7]
- Updated dependencies [3247be7]
  - @necto/constants@2.2.0
  - @necto/dom@1.14.0
  - @necto/strings@1.10.1

## 1.1.3

### Patch Changes

- Updated dependencies [3e16777]
  - @necto/dom@1.13.0

## 1.1.2

### Patch Changes

- Updated dependencies [b0227ba]
  - @necto/dom@1.12.0

## 1.1.0

### Minor Changes

- 3c0e17f: Release `@necto/cookie`, a cookie library for the browser and the server.

  - `parseCookie` parses a `Cookie` header into a null-prototype object (first value wins, safe percent-decoding).
  - `parseSetCookie` parses a `Set-Cookie` header into a cookie with typed attributes.
  - `stringifySetCookie` builds a `Set-Cookie` string and validates names, values, attributes, `SameSite=None`/`Partitioned` requiring `Secure`, `__Secure-`/`__Host-` prefix rules and the 4096-byte limit.
  - `CookieSameSite` and `CookiePriority` constants.
  - `@necto/cookie/browser` entry with `CookieClient` and a shared `cookies` instance: `get`, `getAll`, `has`, `set`, `delete`, `subscribe` and `withAttributes`. Changes are synced across clients, tabs (Cookie Store API, with a `BroadcastChannel` and window-focus fallback) and are safe to import during SSR.
