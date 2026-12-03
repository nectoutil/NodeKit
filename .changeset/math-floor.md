---
'@necto/math': minor
---

- Add `floor(value, decimals?)` in a new `arithmetic` group. It rounds down toward negative infinity, optionally to a number of decimal places (negative values round to tens, hundreds and so on). It does its own rounding rather than delegating to `Math.floor`, and moves the decimal point through the number's decimal text so values such as `4.35` are not lost to binary floating point.
- Add `ceil(value, decimals?)`, the counterpart of `floor`, with the coded error `NT0703` for non-integer decimals.
- Add `max(...values)` to the `statistics` group, matching `Math.max`.
- `min` now converts every argument even after a NaN, so a value that cannot be converted still throws, as with `Math.min`.
- Add `log2(value)` in the same group, also written from scratch. Powers of two give exact integers, other values are within a few units in the last place of `Math.log2`, and special values (NaN, negatives, zero, Infinity) follow `Math.log2`.
- Move `clamp` into the `arithmetic` group. It is still exported from the package root.
- Add coded errors with full messages in development and a link in production: `NT0701` (percentage outside 0 to 1) and `NT0702` (`floor` decimals is not an integer). Both are still thrown as `RangeError`.
- Ship a development build under `dist/dev`, selected through the `development` export condition.
