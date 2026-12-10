---

title: Interacciones
description: Mover, redimensionar y seleccionar con ratón, táctil y teclado.
---

Las interacciones usan eventos de puntero. En táctil hay que **mantener pulsado** (~350 ms) para empezar a arrastrar, de modo que el scroll siga funcionando. `Esc` cancela.

| Acción            | Cómo                                                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Mover**         | Arrastra un evento a otro día (mes, fila «todo el día») o a otro hueco (semana/día). Las barras multidía conservan el día agarrado. |
| **Redimensionar** | Arrastra el borde superior/inferior de un bloque, o el izquierdo/derecho de una barra.                                              |
| **Seleccionar**   | Arrastra sobre días o huecos para crear un evento en ese rango (`permissions.add` / `onSlotSelect`).                                |
| **Editar**        | Pulsa el evento (`permissions.edit`).                                                                                               |

La rejilla horaria hace auto-scroll cerca de sus bordes. Se desactiva con `draggable={false}` y `resizable={false}`.

## Restricciones

Devuelve `false` para impedir una acción; la previsualización del arrastre desaparece.

```tsx
<Calendar
  selectAllow={(range) => range.start.getDay() !== 0}
  eventAllow={(next, event) => event.data?.locked !== true}
/>;
```

## Eventos

`onEventClick`, `onEventMove`, `onEventResize`, `onEventAdd`, `onEventEdit`, `onEventRemove` y `onSlotSelect` informan de cada acción. En modo controlado, `onChange` entrega la lista completa actualizada.

## Teclado

- Flechas: moverse entre celdas del mes. `PageUp` / `PageDown` cambian de mes y `Enter` crea un evento.
- Sobre un evento: **Alt + flechas** lo mueve y **Alt + Shift + flechas** lo redimensiona. Se anuncia con una región `aria-live` (`labels.eventMoved`).
- En el cronograma, **Alt + ↑/↓** cambia el evento de recurso.
- `Ctrl/Cmd + Z`, `Ctrl + Shift + Z` y `Ctrl + Y` deshacen y rehacen si `undoRedo` está activo.
- `Delete` / `Backspace` sobre un evento lo borra si `permissions.remove`.

## Móvil

Un gesto rápido (< 350 ms) de deslizamiento horizontal cambia de periodo (`swipeNavigation`), sin interferir con la pulsación larga de arrastre. Las asas de redimensionado son más grandes en pantallas táctiles.
