---
'@necto-react/hooks': minor
---

Added `useSafeArea`, which lets the pointer travel between separate elements without counting as having left them, such as from a button to the menu it opened. After `watch()` is called it follows the pointer and calls `onEnter` when it arrives on one of the elements, or `onLeave` when it moves out of the shape that spans them or out of the window.
