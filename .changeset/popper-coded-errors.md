---
'@necto/popper': patch
---

Add coded errors (`NT0501`–`NT0506`) using `@necto/assert`, with full messages in development and a link in production:

- `NT0501` / `NT0502`: `computePosition` was given a reference or floating value that is not a DOM element.
- `NT0503`: the placement is not valid.
- `NT0504` / `NT0505`: `createMiddleware` was given no name or no function.
- `NT0506`: `offset` was given a value that is not a finite number.

The package now ships a development build under `dist/dev`, selected through the `development` export condition, alongside the production build.
