---

title: Introducción
description: Qué es Calendar y cómo está organizado.
---

`@fabianrguez/calendar-react` es el adaptador de React de Calendar: un componente de calendario de eventos con estilos Tailwind CSS v4. La librería gestiona la interfaz y el estado, pero **tú decides dónde se guardan los datos**.

Está construido sobre [`@fabianrguez/calendar-core`](/es/core/introduction/) y reexporta lo que necesitas de él, así que solo instalas el paquete de React.

## Características

- Vistas `month`, `week`, `day`, `days`, `year`, `agenda` y `timeline`.
- Modo controlado y no controlado, con adaptadores de almacenamiento síncronos o asíncronos.
- Eventos recurrentes con ámbito _este_, _siguientes_ o _todos_.
- Varias capas de calendario, recursos, horario laboral y deshacer/rehacer.
- Animaciones que respetan `prefers-reduced-motion`.
- Modo impresión, navegación por deslizamiento y vista alternativa en móvil.
- Importación y exportación `.ics` (desde el [core](/es/core/ics/)).
