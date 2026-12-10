# @fabianrguez/calendar-react

Customizable event calendar for React (month, week, day, agenda, year and resource timeline), styled with Tailwind CSS v4. It handles the UI and the state; **you decide where to store it**.

```bash
npm install @fabianrguez/calendar-react
```

```css
/* Tailwind v4 */
@import "tailwindcss";
@import "@fabianrguez/calendar-react/tailwind.css";
```

No Tailwind? Import the precompiled styles instead: `import "@fabianrguez/calendar-react/styles.css";`.

```tsx
import { Calendar, createWebStorage } from "@fabianrguez/calendar-react";

export function App() {
  return (
    <Calendar
      className="h-[700px]"
      defaultEvents={events}
      storage={createWebStorage("my-calendar")}
      editable
    />
  );
}
```

- Fully typed, with JSDoc on every prop.
- Controlled (`events` + `onChange`) or uncontrolled (`defaultEvents` + optional `storage`).
- In development, the component warns about common mistakes (controlled mode without `onChange`, invalid dates, duplicated ids…).
- Re-exports everything from [`@fabianrguez/calendar-core`](../core), so this is the only package you install.

See the project README for the full documentation.
