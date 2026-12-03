---
'@necto/constants': minor
'@necto/math': patch
---

`@necto/constants`:

- Add `MATH`, the standard mathematical constants (`E`, `PI`, `TAU`, `LN2`, `LN10`, `LOG2_E`, `LOG10_E`, `SQRT2`, `SQRT1_2`).
- Add `FLOAT64`, the layout of a double-precision number (`EXPONENT_BIAS`, `EXPONENT_MASK`, `UNIT_EXPONENT_BITS`, `SMALLEST_NORMAL`, `SIGNIFICAND_BITS`, `TWO_TO_THE_52`).

Both are sourced from stdlib (`@stdlib/constants-float64-*`, Apache-2.0) and bundled at build time, with the licence notices kept in the output.

`@necto/math`: `log2` reads its constants from `@necto/constants` instead of defining them locally.
