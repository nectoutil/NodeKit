---
'@necto/mergers': patch
---

Tightened the return type of `mergeDefaults`. When the source may be `null` or `undefined`, keys that only the source could supply are now optional. A key whose default is optional stays optional. Symbol keys, which are not copied, are no longer in the type. Also documented how `mergeProps` treats event handlers, and fixed the licence link in the README.
