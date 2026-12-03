---
'@necto/assert': minor
---

`assert` takes an optional third argument: the error class to throw. It defaults to `AssertionError`; pass `RangeError`, `TypeError` or your own class when callers need to tell failures apart.

```ts
assert(value >= 0, 'Value must not be negative', RangeError);
```
