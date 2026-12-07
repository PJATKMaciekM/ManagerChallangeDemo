# AI Manager Challenge — Frontend Demo

Small Proof of Concept of a virtual manager workspace: a desktop shell opens **Documents** (Tiptap) and **File Manager** in real browser windows via `window.open()`, with all data in `localStorage`. No backend and no AI.

**Live demo:** [https://pjatkmaciekm.github.io/ManagerChallangeDemo/](https://pjatkmaciekm.github.io/ManagerChallangeDemo/)

## Stack

- React + TypeScript + Vite
- Tailwind CSS
- Tiptap (+ StarterKit)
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

## Features

- Virtual desktop with branding, taskbar clock, demo user, and **Reset Demo**
- Native multi-window apps: File Manager, Documents, Activity Log
- Tiptap editor: bold/italic/strike, headings, lists, undo/redo, rename, save status, autosave, word count
- File Manager: three folders, document list, create / open / rename
- Seed data loaded once (does not overwrite user edits until Reset Demo)
- Cross-window sync via `storage` + focus / visibility refresh
- Coming soon icons: Mail, Chat, Spreadsheet, AI Assistant

## Project structure

```
src/
  apps/desktop/          # Desktop shell
  apps/documents/        # Tiptap document editor
  apps/file-manager/     # File explorer
  apps/activity/         # Optional activity log (P2)
  components/            # Shared UI (dialogs, banners)
  data/seed.ts           # Demo folders + documents
  services/              # Persistence layer (swap-ready for Django)
  hooks/                 # Store / activity subscriptions
  lib/                   # Window helpers, formatting
  types/                 # Shared TypeScript types
```

## Known limitations

- Frontend-only; data lives in the browser `localStorage`
- No authentication, collaboration, DOCX export, or version history
- Pop-up blockers may block `window.open()` — allow pop-ups for the demo origin
- Browsers may open a tab instead of a window; that is acceptable
- Desktop-first; not optimized as a mobile product
- Mail / Chat / Spreadsheet / AI Assistant are placeholders only

## Cursor skills

Local Cursor can discover [unslop](.cursor/skills/unslop) at `.cursor/skills/unslop` (CC BY 4.0; Damir Sokolovsky / https://github.com/heydamir/unslop).

## Future Django integration

Document I/O is isolated in `src/services/documentService.ts`. A later Django + PostgreSQL backend can replace these localStorage helpers with `fetch`/API calls without rewriting the desktop, editor, or file manager UI.
