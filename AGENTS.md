# Abstractor

This file is the single source of truth for every AI agent and contributor working on this project. `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md` only point here. Put rule changes in this file, never in those.

## Description

Abstractor is a desktop app built with Electron and React.

TODO (owner): describe what the app does and who it is for. Agents must not guess this; ask when it matters.

## Decisions

| Area | Choice |
|---|---|
| Language | TypeScript, strict mode |
| Desktop shell | Electron |
| Build and dev server | electron-vite |
| UI | React function components |
| Shared UI state | Zustand |
| Package manager | npm |

Ask the owner before replacing any of these or adding a library that overlaps with one.

## Structure

- `src/main/`: main process. Windows, files, OS access, secrets.
- `src/preload/`: the bridge. Exposes a small typed API as `window.api`.
- `src/renderer/src/`: React UI. No Node.js or Electron imports.
- `src/renderer/src/stores/`: Zustand stores, one file per topic.
- `out/`: build output. Never edit or commit it.

## Commands

- `npm run dev`: run with hot reload
- `npm run typecheck`: check types
- `npm run build`: typecheck, then build into `out/`
- `npm start`: run the built app

## Laws

### Security

1. Never turn off `contextIsolation` or `sandbox`, and never turn on `nodeIntegration`.
2. The renderer reaches the OS only through `window.api`. Expose one specific function per task, never raw `ipcRenderer`.
3. Validate in the main process everything that arrives from the renderer.
4. Keep the Content-Security-Policy in `src/renderer/index.html`. Do not add `unsafe-eval` or inline scripts.
5. Never commit `.env` files, keys or tokens.

### Environment variables

1. Read them with `import.meta.env`.
2. The prefix decides which code can see a variable: `MAIN_VITE_` for main, `PRELOAD_VITE_` for preload, `RENDERER_VITE_` for renderer, `VITE_` for all three.
3. Values are copied into the built app as plain text, so anyone with the app can read them. No prefix makes a value secret. Real secrets belong on a server.
4. When adding a variable, list its name with a fake value in `.env.example`.

### State

1. Use Zustand for state shared between components and `useState` for state used by one component.
2. Select only what is needed: `useCounterStore((state) => state.count)`, not the whole store.
3. Change state through actions defined in the store.

### Code

1. Do not use `any`. Fix type errors instead of silencing them.
2. Keep changes small and limited to the request.
3. Run `npm run build` before calling work finished, and report failures honestly.
4. Commit or push only when the owner asks.
