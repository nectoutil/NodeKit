---
'@necto-react/components': minor
---

`VisuallyHidden` now hides its content with one shared rule added to the document, marking the element with `data-necto-visually-hidden`, and no longer writes inline styles. With `isFocusable`, the rule reveals the content through `:focus-within`, so no script runs when focus moves. A new `styleInjection` prop restores the inline styles with `styleInjection="inline"`, for server-rendered HTML that must be hidden before any script runs. The legacy `clip` declaration is dropped in favour of `clip-path`.
