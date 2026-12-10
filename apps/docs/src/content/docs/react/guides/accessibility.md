---

title: Accessibility
description: Keyboard, screen readers and testing.
---

- The calendar is a labeled region (`role="region"`, `aria-label` with the period title).
- Events are focusable; `Enter` or `Space` opens them and `Delete` removes them (with `permissions.remove`).
- **Move and resize with the keyboard**: Alt + arrows and Alt + Shift + arrows. The result is announced in an `aria-live` region (`labels.eventMoved`).
- When the period changes, the new title is announced (`labels.periodChanged`).
- Dialogs (`role="dialog"`, `aria-modal`) trap focus with Tab and return it to the element that opened them when closed. The popover does not trap focus.
- Animations respect `prefers-reduced-motion`.
- The test suite runs `axe-core` on the views and the form.

:::tip
If you use `renderEventForm` or `renderToolbar`, keep these guarantees in your component: labeled controls, managed focus and correct roles.
:::
