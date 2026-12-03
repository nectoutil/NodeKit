---
'@necto/crypto': patch
---

Fix the package failing to load in browsers. `md5` reached Node's native hash through `require('node:crypto')`, which the bundler turned into an import of `node:module`. It now looks the module up at runtime with `process.getBuiltinModule` and falls back to the built-in implementation, so nothing Node-specific is imported.
