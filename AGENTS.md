# Abstractor

This file is the single source of truth for every AI agent and contributor working on this project. `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md` only point here. Put rule changes in this file, never in those.

## Description

Abstractor is a desktop launcher for developers. It saves local tools and MCP servers, starts and stops them with per-platform commands, auto-runs them at launch or on a schedule, keeps a timestamped activity log for each, and syncs the list across devices through the user's Google Drive.

## Decisions

| Area | Choice |
|---|---|
| Language | TypeScript, strict mode |
| Desktop shell | Electron |
| Build and dev server | electron-vite |
| UI | React function components |
| Shared UI state | Zustand |
| Package manager | pnpm |
| Packaging | electron-builder |
| Data from the main process | TanStack Query |
| Styling | Tailwind CSS v4 |
| HTTP client | Axios, in the main process only |
| Animation | Motion (`motion/react`); CSS for native popovers |
| Window | The system's title bar by default, a custom one as a setting; closing hides to the tray |
| Storage | JSON files in `userData` |
| Sync | Google Drive API, called from the main process |

Ask the owner before replacing any of these or adding a library that overlaps with one.

## Structure

- `src/shared/`: types, the IPC channel list and presets. No Node.js, Electron or React imports.
- `src/main/`: main process. `app/` holds the window, tray and hardening, `ipc/` the handlers.
- `src/main/services/`: one folder per part (`tools/`, `sudo/`, `agent/`, `drive/`, `lock/`, `storage/`, `network/`, `updates/`), each set up by its `index.ts`.
- `src/preload/`: the bridge. `api/` has one file per domain of `window.api`.
- `src/renderer/src/components/ui/`: generic components with no store or query access.
- `src/renderer/src/components/layout/`: the app frame.
- `src/renderer/src/components/tools/`: tool pieces shared by screens.
- `src/renderer/src/screens/<name>/`: one folder per screen or dialog.
- `src/renderer/src/queries/`: TanStack Query keys and one hook per domain.
- `src/renderer/src/providers/`: app-wide providers.
- `src/renderer/src/stores/`: Zustand stores for UI state, one file per topic.
- `src/renderer/src/styles/theme.css`: design tokens.
- `resources/`: logo and icons.
- `.github/workflows/build.yml`: packages the app on GitHub. Started by hand only, never on push.
- `scripts/`: developer scripts run by `package.json`.
- `out/`: build output. Never edit or commit it.

## Commands

- `pnpm dev`: run with hot reload
- `pnpm typecheck`: check types
- `pnpm build`: typecheck, then build into `out/`
- `pnpm start`: run the built app
- Versions: patch and minor run 0 to 12, then carry over. `pnpm dist` and the Build workflow count from the newest release tag or `package.json`, whichever is higher (`scripts/version.mjs`).
- `pnpm dist`: ask for the OS and format, then package into `dist/`; `pnpm dist linux deb` skips the questions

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

### Storage

1. Every file in `userData` is declared in `src/main/services/storage/storage.ts`. Services receive the file they need and never build a data path.
2. Secrets are encrypted with the system keychain (`safeStorage`) before they are written. One exception, chosen by the owner: the Drive file carries the lock password's salted hash, so every device has the same password.
3. The administrator password for `sudo` is kept in memory only, never written or synced, and forgotten on lock and quit. A run an agent asks for gets it only after the user confirms.
4. Tools, settings and the lock password sync, and the user can turn each off, which deletes it from Drive. The Google token, command approvals and activity logs never leave the device.

### HTTP

1. Every request goes through the client from `services/network/apiClient.ts`. Do not call `fetch` or a bare `axios`. The one exception is `electron-updater`, which downloads app updates itself.
2. The renderer makes no HTTP requests. It asks main through `window.api`.
3. The network log and its page exist only under `pnpm dev`, and are never written to disk.
4. Add the name of any new secret header or field to `services/network/redact.ts`, so it is hidden.

### SOLID

1. Single responsibility: one component, hook, store or service per file, with one reason to change. UI draws, stores hold state, main-process services do OS work.
2. Open/closed: extend through `variant` props, `children` and lookup tables, not new `if` chains in shared components.
3. Liskov: wrappers accept the props of the element they wrap (`ComponentProps<'button'>`) and behave like it.
4. Interface segregation: pass only the fields a component uses. `window.api` is split by domain (`window`, `tools`, `settings`, `sync`, `lock`, `network`, `updates`, `logs`, `agent`, `sudo`).
5. Dependency inversion: components depend on query hooks, stores and typed contracts in `src/shared/`, never on IPC. Services receive dependencies (file path, callbacks) as arguments.

### State

1. Data owned by the main process is read and changed through TanStack Query. Never copy it into Zustand.
2. Zustand holds shared UI state; `useState` holds state used by one component.
3. Select only what is needed: `useUiStore((state) => state.page)`, not the whole store.
4. Change store state through actions defined in the store.

### Hooks and providers

1. One hook per domain (`useTools`, `useDrive`, `useLogs`, `useTheme`) holds that domain's data and actions. Add to it instead of writing another small hook.
2. Do not write a hook that only wraps another hook. A component reaches data in one step.
3. App-wide wiring, such as listening to events from main, lives in `providers/`, not in `App.tsx` or `main.tsx`.
4. Shared UI logic goes in the Zustand store's actions.
5. Readability comes before splitting. A longer file is better than a chain of files.

### Components

1. Anything used twice, or with its own behaviour, becomes a component. Check `components/ui/` before writing markup.
2. Screens never import from other screens. Shared pieces move up into `components/`.
3. Aim for under 150 lines per file, unless splitting makes it harder to read.

### React

1. Function components and hooks only. Keep render pure.
2. Use `useEffect` only to sync with something outside React, always with cleanup.
3. Derive values during render; do not copy them into state.
4. Use stable ids as keys, never the array index, when a list can change.
5. Never use `innerHTML` or `dangerouslySetInnerHTML`.
6. Use semantic elements and labels, with keyboard support and visible focus.

### Electron

1. IPC channels live in `src/shared/ipc.ts`: `TO_SYSTEM` for requests from the page (`invoke`/`handle`), `TO_RENDERER` for pushes from main (`send`/`on`).
2. Check the sender of every IPC message and validate every argument.
3. Deny new windows, navigation and permission requests.
4. The renderer never passes a command to run or a URL to open. It passes a tool id and main looks up the rest.
5. Event subscriptions in preload pass only the payload and return an unsubscribe function.
6. Use async Node APIs in main. Track every started process and stop it on quit.
7. A command that arrives through sync must not run until the user approves it on that device.
8. Agents control the app through the local MCP server in `services/agent/`: this computer only, token required. A command an agent adds or changes needs approval like a synced one, and agents get no way to approve or delete.
9. While the app is locked, main answers only the channels in `OPEN_WHEN_LOCKED` and pushes no data to the page.

### electron-vite

1. Keep preload sandboxed: CommonJS output, `preload.build.externalizeDeps: false`, and no `"type": "module"` in `package.json`.
2. Load main-process files with `?asset` imports, not hand-built paths.
3. Renderer packages are bundled at build time. No CDNs; fonts and icons are local.
4. `pnpm dev` watches main and preload (`electron-vite dev -w`).

### Styling

1. Colors, type and radii are tokens in `styles/theme.css`. No raw hex in components.
2. Dark mode changes token values, so components do not use `dark:` classes.

### Animation

1. Take timing and presets from `components/ui/motion.ts`.
2. Animate to show a change (enter, leave, move), and keep it under 200 ms.
3. Respect the system's reduce-motion setting.

### Code

1. Do not use `any`. Fix type errors instead of silencing them.
2. Keep changes small and limited to the request.
3. Run `pnpm build` before calling work finished, and report failures honestly.
4. Commit or push only when the owner asks.
5. Write code a person can read at a glance: clear names, one step per line, and small named functions. No code packed into one long line or string. Say in a comment why, not what.
6. Change files directly, one visible change at a time. A script the project needs is written for Node, never Python or another language.
