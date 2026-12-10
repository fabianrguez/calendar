---

title: Accesibilidad
description: Teclado, lectores de pantalla y pruebas.
---

- El calendario es una región con etiqueta (`role="region"`, `aria-label` con el título del periodo).
- Los eventos son enfocables; `Enter` o `Espacio` los abre y `Delete` los borra (con `permissions.remove`).
- **Mover y redimensionar con teclado**: Alt + flechas y Alt + Shift + flechas. El resultado se anuncia en una región `aria-live` (`labels.eventMoved`).
- Al cambiar de periodo se anuncia el nuevo título (`labels.periodChanged`).
- Los diálogos (`role="dialog"`, `aria-modal`) atrapan el foco con Tab y lo devuelven al elemento que los abrió al cerrarse. El popover no atrapa el foco.
- Las animaciones respetan `prefers-reduced-motion`.
- La suite de tests ejecuta `axe-core` sobre las vistas y el formulario.

:::tip
Si usas `renderEventForm` o `renderToolbar`, mantén estas garantías en tu componente: etiquetas en los controles, foco gestionado y roles correctos.
:::
