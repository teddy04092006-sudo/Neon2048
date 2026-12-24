# Neon2048

Neon-themed **2048** sliding tile puzzle game built with **TypeScript**, **Vite**, and **CSS Grid**.

## Features

- Smooth 4×4 sliding & merging with keyboard (`Arrow Keys` / `WASD`) and touch swipe support
- Up to 20-step **Undo** (`Z`) and persistent **Best Score** via `localStorage`
- Pure functional board engine with `node:test` unit tests and GitHub Actions CI

## Architecture

```mermaid
flowchart LR
  Input[Keyboard / Touch] --> UI[src/main.ts DOM Renderer]
  UI --> Engine[src/engine/board.ts]
  Engine --> State[GameState: Grid, Score, History]
  State --> UI
```

## Local Development & Tests

```bash
npm install
npm run dev
npm run build
npm test
```
