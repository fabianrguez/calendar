---

title: Introducción
description: "@fabianrguez/calendar-core: lógica de calendario sin UI ni framework."
---

`@fabianrguez/calendar-core` es la mitad sin framework de Calendar. No depende de React ni del DOM, así que puedes usarlo en Node, workers o con cualquier librería de UI para construir tu propio calendario.

## Qué incluye

- **Fechas**: cuadrículas de mes, utilidades de semana, rangos visibles y navegación por vista.
- **Eventos**: funciones puras para añadir, actualizar, mover, redimensionar y eliminar eventos.
- **Recurrencia**: expandir series en ocurrencias y editarlas con un ámbito.
- **Maquetación**: colocar eventos solapados en columnas y barras multidía en carriles.
- **Store y almacenamiento**: un store observable con persistencia síncrona o asíncrona.
- **iCalendar**: importación y exportación `.ics`.
- **Utilidades**: etiquetas, horario laboral y generación de ids.

:::tip
¿Usas React? Usa el [paquete React](/es/react/introduction/), que reexporta todo lo que necesitas del core.
:::
