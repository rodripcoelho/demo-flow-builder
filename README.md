# Flow Studio (asUgo Flow Canvas)

Interactive workshop demo for co-designing a **Salesforce Marketing Cloud Next** flow with clients — visually, in plain language.

Not a Journey Builder clone. Facilitators guide Discover → Define → Build → Review on a projector-friendly canvas.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build   # production build
npm run preview # preview the build
```

No backend or login. State persists in `localStorage` so a refresh won’t kill a live workshop.

## Host on GitHub Pages (anyone with the link)

1. Create a **public** repo named `demo-flow-builder` on GitHub and push this project to `main`.
2. Repo **Settings → Pages → Build and deployment**: Source = **GitHub Actions**.
3. After the workflow runs, the site is at:

   `https://<your-username>.github.io/demo-flow-builder/`

The deploy workflow builds on every push to `main`. The site is public (link-only privacy).

## How to run the workshop (1 minute)

1. Open **Discover** — capture journey name, persona, goal, lifecycle stages, trigger, KPIs.
2. Move to **Define** — walk the rules questions; sticky notes fill the capture board.
3. Open **Build** — drag blocks onto the canvas, or click **Load merchant onboarding example**.
4. Finish on **Review** — export PDF (print), JSON, or copy summary for the client.

**Facilitator aids** (top right): Presenter mode · Tips · Watch for · Load merchant example.

Keyboard on the canvas: `Delete` selected block · `Ctrl/Cmd+Z` undo · `Ctrl/Cmd+Shift+Z` or `Ctrl+Y` redo · `Esc` deselect.

## Stack

- Vite + React + TypeScript
- Zustand (persisted)
- React Flow (`@xyflow/react`) for the journey canvas
- asUgo brand tokens (teal / navy)

## Sample data

The merchant onboarding example is **fictitious** demo content for workshops only.
