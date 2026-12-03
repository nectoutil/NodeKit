---
'@necto-react/popper': patch
---

Declare `react-dom` as a peer dependency so it is no longer bundled into the build. The bundled copy pulled in `createRequire` from `node:module`, which broke the package in browsers, and gave consumers a second `react-dom` instance.
