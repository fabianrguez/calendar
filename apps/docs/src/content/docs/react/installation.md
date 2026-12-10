---

title: Installation
description: Dependencies and Tailwind setup.
---

```bash
npm install @fabianrguez/calendar-react
```

Requirements: React 18 or 19. Tailwind CSS is optional: pick one of the two ways to load the styles.

## Next.js and React Server Components

The package ships with the `"use client"` directive, so you can import `Calendar` and `useCalendarStore` from Server Components files without wrapping them yourself. Props that are functions (`renderEvent`, handlers…) still have to come from a Client Component.

## Styles

### With Tailwind CSS v4

Import the package's Tailwind entry after Tailwind. It tells Tailwind where to find the classes the component uses:

```css
@import "tailwindcss";
@import "@fabianrguez/calendar-react/tailwind.css";
```

Your own `classNames` are merged with the defaults and can use any utility of your project.

### Without Tailwind (precompiled CSS)

Import the ready-made stylesheet once in your app (also valid for Tailwind v3 projects):

```ts
import "@fabianrguez/calendar-react/styles.css";
```

It only contains the utilities the calendar uses, inside CSS layers, plus a small reset scoped to the calendar, so it never touches the rest of your page. Your own unlayered CSS always wins over it.

Animations (keyframes) and print styles are included in the component itself; you don't need any additional CSS.

## Core only

If you only need the logic (dates, recurrence, `.ics`, store), see the [core package](/core/installation/).
