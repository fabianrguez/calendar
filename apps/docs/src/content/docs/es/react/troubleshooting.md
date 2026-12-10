---

title: Solución de problemas
description: Soluciones a los problemas de configuración más comunes.
---

En desarrollo el componente muestra un aviso `[calendar]` en la consola para la mayoría de estos casos.

## El calendario no tiene estilos

Carga los estilos de una de las dos formas (consulta [Instalación](/es/react/installation/)):

```css
/* Tailwind v4 */
@import "tailwindcss";
@import "@fabianrguez/calendar-react/tailwind.css";
```

```ts
// Sin Tailwind
import "@fabianrguez/calendar-react/styles.css";
```

## El calendario es diminuto o no tiene altura

Ocupa el ancho de su contenedor. Dale una altura con `className`, por ejemplo `className="h-[700px]"`.

## Las ediciones no se conservan (modo controlado)

Con `events` el estado es tuyo: pasa `onChange` y guarda el resultado.

```tsx
const [events, setEvents] = useState<CalendarEvent[]>(initial);

<Calendar events={events} onChange={setEvents} permissions={{ edit: true }} />;
```

`defaultEvents` y `storage` se ignoran cuando se pasa `events`.

## Los eventos no aparecen

- `start` y `end` deben ser objetos `Date`, no cadenas. Si cargas JSON, conviértelo con `parseEvents(text)`.
- `end` no puede ser anterior a `start` y los ids deben ser únicos.
- `editable` y `permissions` están desactivados por defecto: el calendario es de solo lectura hasta que los actives.

## La vista timeline está vacía

Necesita `resources`, y cada evento debe definir `resourceId`.
