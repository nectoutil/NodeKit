---
'@necto/file': patch
'@necto/image': patch
'@necto/url': patch
'@necto/assert': patch
'@necto/crypto': patch
---

Remove build options that had no effect (`outDir: 'dist'` and `splitting: false`). The published output is unchanged.
