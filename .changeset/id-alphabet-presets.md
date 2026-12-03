---
'@necto/id': minor
'@necto/dom': patch
---

`@necto/id`:

- Add the `Alphabet` presets (`Lowercase`, `Uppercase`, `Letters`, `Numeric`, `Alphanumeric`, `LowercaseAlphanumeric`, `UrlSafe`, `Hex`), built from the character sets in `@necto/constants`.
- `id()` takes its alphabet as a string as well as an array of characters.
- Generation is now unbiased: every character of the alphabet is equally likely.
- `id()` uses `floor` from `@necto/math`.
- Add coded errors: `NT0601` (length is not a positive integer) and `NT0602` (alphabet is empty or longer than 256 characters), with full messages in development and a link in production.
- Ship a development build under `dist/dev`, selected through the `development` export condition.

`@necto/dom`: style markers are generated with `id(7, Alphabet.LowercaseAlphanumeric)`.
