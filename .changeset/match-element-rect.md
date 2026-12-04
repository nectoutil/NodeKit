---
'@necto/dom': minor
---

Added `matchElementRect`, which moves and sizes an absolutely or fixed positioned element so that it covers a target exactly. The target is another element or any box in viewport coordinates. It works whatever the element is positioned against, and leaves the element alone when the target has no size.
