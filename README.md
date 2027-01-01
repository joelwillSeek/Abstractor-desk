# Abstractor

A desktop launcher for the local tools and MCP servers you run while developing.

**Runs on**

<p>
  <img src="https://skillicons.dev/icons?i=linux" alt="Linux" title="Linux" height="40">
  <img src="https://skillicons.dev/icons?i=windows" alt="Windows" title="Windows" height="40">
  <img src="https://skillicons.dev/icons?i=apple" alt="macOS" title="macOS" height="40">
</p>

**Made with**

<p>
  <a href="https://www.electronjs.org"><img src="https://skillicons.dev/icons?i=electron" alt="Electron" title="Electron" height="40"></a>
  <a href="https://www.typescriptlang.org"><img src="https://skillicons.dev/icons?i=ts" alt="TypeScript" title="TypeScript" height="40"></a>
  <a href="https://react.dev"><img src="https://skillicons.dev/icons?i=react" alt="React" title="React" height="40"></a>
  <a href="https://vite.dev"><img src="https://skillicons.dev/icons?i=vite" alt="Vite" title="Vite" height="40"></a>
  <a href="https://tailwindcss.com"><img src="https://skillicons.dev/icons?i=tailwind" alt="Tailwind CSS" title="Tailwind CSS" height="40"></a>
  <a href="https://nodejs.org"><img src="https://skillicons.dev/icons?i=nodejs" alt="Node.js" title="Node.js" height="40"></a>
  <a href="https://pnpm.io"><img src="https://skillicons.dev/icons?i=pnpm" alt="pnpm" title="pnpm" height="40"></a>
</p>

Also [electron-vite](https://electron-vite.org), [electron-builder](https://www.electron.build), [Zustand](https://zustand.docs.pmnd.rs), [TanStack Query](https://tanstack.com/query), [Motion](https://motion.dev) and [Axios](https://axios-http.com).

## Quick links

- [Download](https://github.com/joelwillSeek/Abstractor-desk/releases)
- [The point](#the-point)
- [Features](#features)
- [Install](#install)
- [User guide](#user-guide)
- [Things to know](#things-to-know)
- [Security](#security)
- [Development](#development)
- [Building](#building)
- [Releasing](#releasing)
- [Forking](#forking)
- [Project layout](#project-layout)
- [Project rules (AGENTS.md)](AGENTS.md)
- [License](#license)

## The point

A normal working day needs a database, a cache, a dev server, a webhook tunnel, a mail catcher and a few MCP servers. Each has its own command, often a different one per operating system, and each ends up in its own terminal tab. You have to remember the commands, notice when something dies, and set it all up again on your next computer.

Abstractor keeps that list in one place. Save a command once, then start and stop it with a click, see whether it is really running, read what it printed, and have the same list on every device you use.

The name is the idea: you work with "Postgres" or "API", and the shell command behind it is abstracted away.

## Features

- Save, start, stop and reorder tools and MCP servers.
- Separate start and stop commands for macOS, Linux and Windows.
- Templates such as Postgres + Redis, Vite, Stripe webhook tunnel, Mailpit and LocalStack.
- Port checks that show whether a tool is really up.
- Auto-run when the app opens, or on a schedule.
- A timestamped activity log for each tool.
- `sudo` commands without a terminal (macOS and Linux).
- Google Drive sync between devices.
- A local MCP server so AI agents can manage your tools.
- App lock with auto-lock.
- Tray icon, themes, accent colors and editable keyboard shortcuts.

## Install

Download a package from the [Releases page](https://github.com/joelwillSeek/Abstractor-desk/releases).

| System | Package | Updates itself |
|---|---|---|
| Linux | AppImage or deb | Yes |
| Windows | Installer (`.exe`) | Yes |
| macOS | dmg | No, download the new version |

The packages are not code signed, so Windows and macOS may warn you before the first start.

On Linux, make an AppImage executable before running it (`chmod +x Abstractor*.AppImage`). It adds its own launcher entry on each start.

## User guide

### Your first tool

1. Press **Add a tool** (`Ctrl+N`, or `⌘N` on macOS) and pick a template or start empty.
2. Enter a name and the command for your operating system.
3. Optionally set a port, a stop command and when it should run.
4. Start it, and open its activity log to see the output.

### Writing commands

- Commands start in your **home folder**. For a project, change folder first: `cd ~/code/shop && npm run dev`.
- On macOS and Linux they run in your login shell. On Windows they run in `cmd`.
- A **stop command** is for a start command that launches something and then exits, such as `docker compose up -d`.
- A **port** lets Abstractor show "starting" until the port opens, and notice tools started elsewhere.

### Pages

| Page | What it is for |
|---|---|
| Quick Launch | All your tools: start, stop, edit, reorder and read logs |
| Auto Run | What runs on its own, at launch or on a schedule |
| MCP Server | Connect an AI agent |
| Google Drive | Sign in and sync |
| Updates | Check for and install a new version |
| Settings | Appearance, security, sync, updates and shortcuts |

### Keyboard shortcuts

Use `⌘` in place of `Ctrl` on macOS. All of them can be changed in Settings.

| Shortcut | Action |
|---|---|
| `Ctrl+N` | Add a tool |
| `Ctrl+Enter` | Start the auto-run queue |
| `Ctrl+Shift+S` | Stop all tools |
| `Ctrl+B` | Show or hide the sidebar |
| `Ctrl+,` | Open Settings |
| `Ctrl+L` | Lock the app |
| `Ctrl+/` | Show the shortcut list |

### Connecting an AI agent

Open the **MCP Server** page and copy the message or the JSON config into your agent. The server listens only on `127.0.0.1:47821` and requires a token. Keep Abstractor open.

An agent can list, add, change, start and stop tools and read their logs. It cannot delete tools or approve commands, and it can do nothing while the app is locked. A command with `sudo` started by an agent waits for you to confirm.

### Google Drive sync

Connect on the **Google Drive** page. Abstractor keeps one file, `abstractor.json`, in an `Abstractor` folder, and can only access files it created. Tools, settings and the lock password can each be turned off, which removes that part from Drive but not from your devices.

## Things to know

- **Closing the window does not quit.** The app stays in the tray, and tools and schedules keep running. Quit from the tray menu.
- **Quitting ends the processes Abstractor started.** It does not run stop commands, so services started that way (for example Docker containers) keep running.
- **Missed schedules are skipped.** Nothing runs later to catch up if the app was closed or the computer asleep.
- **New commands from elsewhere need approval.** If a synced or agent-made tool does not start, review and approve it.
- **`sudo` in auto-run fails quietly** unless the password was already entered. Check the activity log.
- **Some Linux desktops hide tray icons.** Opening Abstractor again brings the window back.
- **The agent port is fixed.** If something else uses `47821`, the MCP Server page shows an error.
- **A forgotten lock password cannot be reset in the app.** Deleting `lock.json` from the data folder removes the lock on that device, but sync can bring it back.

### Where your data is

JSON files in Electron's `userData` folder, inside `~/.config` on Linux, `%APPDATA%` on Windows and `~/Library/Application Support` on macOS.

| File | Holds |
|---|---|
| `tools.json` | Your tools |
| `settings.json` | Settings |
| `approvals.json` | Commands approved on this device |
| `sync.json` | What is kept on Drive |
| `lock.json` | Lock password hash |
| `google-token` | Google sign-in, encrypted |
| `agent.json` | Agent token, encrypted |
| `logs/` | One activity log per tool, capped in size |

A file that cannot be read is renamed with `.corrupt-` and a timestamp, not overwritten.

## Security

Abstractor runs shell commands with your user's permissions, so only save commands you trust.

- A command added or changed by an agent, or arriving through sync, does not run until you approve it on that device.
- The `sudo` password is held in memory only, and forgotten on lock and quit.
- Google and agent tokens are encrypted with the system keychain. Without a keychain they are not saved.
- Command approvals and activity logs never leave the device.
- The app lock protects the window. It does not encrypt your saved tools.
- The synced Drive file contains the salted hash of your lock password, so that every device has the same password.

## Development

You need Git, Node.js 24 and pnpm (the version is in `package.json`).

```bash
git clone https://github.com/joelwillSeek/Abstractor-desk.git
cd Abstractor-desk
pnpm install
cp .env.example .env   # only needed for Google Drive sync
pnpm dev
```

| Command | What it does |
|---|---|
| `pnpm dev` | Run with hot reload |
| `pnpm typecheck` | Check types |
| `pnpm build` | Check types and build into `out/` |
| `pnpm start` | Run the built app |
| `pnpm dist` | Package the app into `dist/` |

Under `pnpm dev` there is an extra **Network** page that shows HTTP calls with secrets removed, and the app does not start locked. If the app closes at once, quit the installed Abstractor first.

### Google Drive setup

1. Create a project in Google Cloud and enable the Google Drive API.
2. Set up the OAuth consent screen.
3. Create an OAuth client of type **Desktop app**.
4. Put its ID and secret in `.env` as `MAIN_VITE_GOOGLE_CLIENT_ID` and `MAIN_VITE_GOOGLE_CLIENT_SECRET`.

These values are compiled into the built app, so anyone with the app can read them. Everything else works without them.

## Building

`pnpm build` only compiles into `out/`. To make an installable package:

```bash
pnpm dist              # asks for the system and format
pnpm dist linux deb    # no questions
```

| System | Formats |
|---|---|
| `linux` | `AppImage`, `deb`, `rpm`, `pacman`, `tar.gz` |
| `win` | `nsis`, `portable`, `zip` |
| `mac` | `dmg`, `zip` |

- The result is in `dist/`.
- `pnpm dist` raises the version in `package.json`. A failed build puts it back.
- macOS packages can only be built on a Mac. Building for Windows on another system may need Wine.
- A `deb` needs a maintainer. `author` in `package.json` is empty, so fill it in before building one locally.

## Releasing

Releases are made on GitHub: **Actions > Build > Run workflow**. Pick a platform and tick **Publish as a release**. Nothing builds on push.

- The repository needs the secrets `MAIN_VITE_GOOGLE_CLIENT_ID` and `MAIN_VITE_GOOGLE_CLIENT_SECRET` for Drive sync to work in the build.
- The version is the next number after the newest release tag or `package.json`, whichever is higher. Patch and minor run 0 to 12, then carry over.
- Publish with **All**. The app looks at the newest release only, so a release missing a platform gives that platform nothing to install.

## Forking

The code is MIT licensed. Before you give your build to anyone, change these so it does not point at the original project:

| What | Where |
|---|---|
| Where releases are published and self-updates come from | `build.publish` in `package.json` |
| Where the app checks for new versions | `updateRepo` in `DEFAULT_SETTINGS`, `src/shared/types.ts` |
| Repository, issue and home page links | `repository`, `bugs`, `homepage` in `package.json` |
| App id and product name | `build.appId` and `build.productName` in `package.json` |
| Author and maintainer | `author` in `package.json` |
| Icons and logo | `resources/` |
| Google OAuth client | Your own, in `.env` and repository secrets |

Keep `build.publish` and `updateRepo` naming the same repository, or the app will not install its own updates.

Also note:

- GitHub turns Actions off on a new fork. Enable them before running **Build**.
- If you rename the app, also check the name in `desktopName`, `src/main/app/desktopEntry.ts`, the Drive folder in `src/main/services/drive/driveClient.ts` and the tray in `src/main/app/tray.ts`.
- A different Google client cannot see files the original app made in Drive, so sync starts fresh.
- Keep the copyright notice in `LICENSE`.

## Project layout

```
src/
  shared/      types, IPC channel names and presets
  main/        Electron main process: window, tray, IPC and services
  preload/     the window.api bridge
  renderer/    the React interface
resources/     logo and icons
scripts/       packaging and version scripts
.github/       the Build workflow
```

The page never touches the system directly: it calls `window.api`, the main process checks the request, and a service does the work.

Read [AGENTS.md](AGENTS.md) before contributing. It holds the project's decisions, structure and rules, for people and AI agents alike.

## License

[MIT](LICENSE)
