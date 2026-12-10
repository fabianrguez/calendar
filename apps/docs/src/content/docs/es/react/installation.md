---

title: Instalación
description: Dependencias y configuración de Tailwind.
---

```bash
npm install @fabianrguez/calendar-react
```

Requisitos: React 18 o 19. Tailwind CSS es opcional: elige una de las dos formas de cargar los estilos.

## Next.js y React Server Components

El paquete incluye la directiva `"use client"`, así que puedes importar `Calendar` y `useCalendarStore` desde archivos de Server Components sin envolverlos. Las props que son funciones (`renderEvent`, manejadores…) siguen teniendo que venir de un Client Component.

## Estilos

### Con Tailwind CSS v4

Importa la entrada de Tailwind del paquete después de Tailwind. Le indica dónde están las clases que usa el componente:

```css
@import "tailwindcss";
@import "@fabianrguez/calendar-react/tailwind.css";
```

Tus `classNames` se fusionan con los de por defecto y pueden usar cualquier utilidad de tu proyecto.

### Sin Tailwind (CSS precompilado)

Importa la hoja de estilos ya generada una vez en tu aplicación (también válida en proyectos con Tailwind v3):

```ts
import "@fabianrguez/calendar-react/styles.css";
```

Solo contiene las utilidades que usa el calendario, dentro de capas CSS, más un pequeño reset limitado al calendario, así que no toca el resto de tu página. Tu CSS propio sin capa siempre tiene prioridad.

Las animaciones (keyframes) y los estilos de impresión se incluyen en el propio componente; no necesitas CSS adicional.

## Solo el core

Si únicamente necesitas la lógica (fechas, recurrencia, `.ics`, store), consulta el [paquete core](/es/core/installation/).
