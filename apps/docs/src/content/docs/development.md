---

title: Development
description: Working in the monorepo.
---

The repository is a monorepo using npm workspaces: `packages/core`, `packages/react`, `apps/demo` and `apps/docs`.

```bash
npm install
npm run dev         # demo
npm run docs:dev    # this documentation
npm test            # library tests
npm run build       # libraries and demo
npm run docs:build  # documentation
```

## Linter and formatter

[Biome](https://biomejs.dev) is used (`biome.json`):

```bash
npm run lint
npm run lint:fix
npm run format
```

File names must be in **kebab-case**. By convention, a blank line is left before every `return` and around multi-line blocks (Biome cannot enforce this).

## Tests

`vitest` with jsdom, including accessibility tests with `axe-core`. Vitest does not type-check, so also run `tsc --noEmit` in each package.
