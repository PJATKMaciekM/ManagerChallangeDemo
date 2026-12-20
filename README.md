# AI Manager Challenge — Frontend Demo

Small Proof of Concept of a virtual manager workspace: a desktop shell opens **Documents** (Tiptap), **Spreadsheet** (Univer Sheets) and **File Manager** in real browser windows via `window.open()`, with all data in `localStorage`. No backend and no AI.

**Live demo:** [https://pjatkmaciekm.github.io/ManagerChallangeDemo/](https://pjatkmaciekm.github.io/ManagerChallangeDemo/)

## Stack

- React + TypeScript + Vite
- Tailwind CSS
- Tiptap (+ StarterKit)
- Univer Sheets (`@univerjs/presets`, `@univerjs/preset-sheets-core`, Apache-2.0)
- Lucide React
- React Router
- Web Storage API (`localStorage`)

## Requirements

- Node.js 20+ (recommended)
- npm 10+

## Install

```bash
npm install
```

## Run (development)

```bash
npm run dev
```

Open the URL printed by Vite. With `base: '/ManagerChallangeDemo/'`, that is usually `http://localhost:5173/ManagerChallangeDemo/`. Keep the desktop tab open and allow pop-ups for this origin so apps can open in separate windows.

## Production build

```bash
npm run build
npm run preview
```

`dist/` is **build output** from `npm run build` (gitignored). Do not treat it as a source folder; CI builds it on every deploy.

## Deploy (GitHub Pages)

On every push to `main`, [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) builds the app and deploys the `dist/` artifact with the official Pages actions.

**One-time setup** (repo owner): **Settings → Pages → Build and deployment → Source = GitHub Actions**. After that, merges to `main` publish to the live URL above.

## Demo flow and login

Entering the site goes through a short flow before the desktop:

1. **Login** (`/login`) with the demo account: login `demo`, password `demo2026` (also shown on the login page). The account is hardcoded in `src/services/sessionService.ts` for the demo only; it is not real authentication.
2. **Instructions** (`/instrukcja`): what the environment is, how windows and saving work, and what each app can do. Shown after every login.
3. **Simulation selection** (`/symulacje`): **Demo** is available, the other simulations are greyed out as coming soon (`src/data/simulations.ts`).
4. **Start confirmation** popup: starting a simulation records the start of access time.
5. **Desktop** (`/pulpit`).

Session and run state live in `localStorage` (`ai-manager-challenge:session`, `ai-manager-challenge:simulation-run`), so app windows opened from the desktop never ask for a login. **Wyloguj** ends the session and the run but keeps documents and sheets; open app windows switch to a "session ended" notice. **Reset Demo** restores documents and sheets only and keeps the session and the access start time. The run stores `startedAt`, and each simulation has `timeLimitMinutes` (30 for Demo). After start, the desktop shows a remaining-time clock counted from `startedAt`, so a refresh or a closed tab does not reset it. When remaining time reaches zero, the desktop shows the notice **Symulacja zakończona** once. Dismissing it leaves the desktop visible with the clock at `00:00`; apps stay usable.

## Features

- Demo login, instructions page and simulation selection before the desktop
- Virtual desktop with branding, remaining-time simulation clock, taskbar clock, demo user, and **Reset Demo**
- Native multi-window apps: File Manager, Documents, Spreadsheet, Activity Log
- Tiptap editor: bold/italic/strike, headings, lists, undo/redo, rename, save status, autosave, word count
- Spreadsheet: open, edit cells, resize / insert columns, formulas (`SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`), rename, save status, autosave
- File Manager: three folders, documents and spreadsheets, create / open / rename
- Seed data loaded once (does not overwrite user edits until Reset Demo)
- Cross-window sync via `storage` + focus / visibility refresh
- Coming soon icons: Mail, Chat, AI Assistant

## Project structure

```
src/
  apps/auth/             # Demo login
  apps/onboarding/       # Instructions page
  apps/simulations/      # Simulation selection
  apps/desktop/          # Desktop shell
  apps/documents/        # Tiptap document editor
  apps/spreadsheet/      # Univer spreadsheet
  apps/file-manager/     # File explorer
  apps/activity/         # Optional activity log (P2)
  components/            # Shared UI (dialogs, banners)
  data/seed.ts           # Demo folders, documents, spreadsheets
  services/              # Persistence layer (swap-ready for Django)
  hooks/                 # Store / activity subscriptions
  lib/                   # Window helpers, formatting
  types/                 # Shared TypeScript types
```

## Known limitations

- Frontend-only; data lives in the browser `localStorage`
- Demo login only (credentials in the bundle, no backend auth); no collaboration, DOCX / XLSX export, or version history
- Spreadsheet uses the open-source Univer core (no charts, pivots, or Office file conversion)
- Pop-up blockers may block `window.open()` — allow pop-ups for the demo origin
- Browsers may open a tab instead of a window; that is acceptable
- Desktop-first; not optimized as a mobile product
- Mail / Chat / AI Assistant are placeholders only

## Cursor skills

Local Cursor can discover [unslop](.cursor/skills/unslop) at `.cursor/skills/unslop` (CC BY 4.0; Damir Sokolovsky / https://github.com/heydamir/unslop).

## Future Django integration

Document and spreadsheet I/O is isolated in `src/services/documentService.ts`, and login and simulation runs in `src/services/sessionService.ts`. A later Django + PostgreSQL backend can replace these localStorage helpers with `fetch`/API calls without rewriting the desktop, editor, spreadsheet, or file manager UI.
