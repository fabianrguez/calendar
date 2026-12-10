---

title: Desarrollo
description: Trabajar en el monorepo.
---

El repositorio es un monorepo con npm workspaces: `packages/core`, `packages/react`, `apps/demo` y `apps/docs`.

```bash
npm install
npm run dev         # demo
npm run docs:dev    # esta documentación
npm test            # tests de las librerías
npm run build       # librerías y demo
npm run docs:build  # documentación
```

## Linter y formateador

Se usa [Biome](https://biomejs.dev) (`biome.json`):

```bash
npm run lint
npm run lint:fix
npm run format
```

Los nombres de fichero deben estar en **kebab-case**. Por convención se deja una línea en blanco antes de cada `return` y alrededor de los bloques de varias líneas (Biome no puede forzarlo).

## Tests

`vitest` con jsdom, incluidas pruebas de accesibilidad con `axe-core`. Vitest no comprueba tipos, así que ejecuta también `tsc --noEmit` en cada paquete.
