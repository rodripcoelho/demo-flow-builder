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

No backend or login. The workshop autosaves in the browser (`localStorage`) so a refresh won’t kill a live session, but that copy only exists in that browser on that computer, and clearing browser data or using a private window loses it.

**To keep a workshop for follow-up, use Export** (top right). It downloads a `.json` workshop file with everything: answers, rules, panels and the full canvas. **Import** opens that file on any computer and restores the workshop exactly. Import also accepts files from the older *Export JSON* button.

## Host on GitHub Pages (anyone with the link)

1. Create a **public** repo named `demo-flow-builder` on GitHub and push this project to `main`.
2. Repo **Settings → Pages → Build and deployment**: Source = **GitHub Actions**.
3. After the workflow runs, the site is at:

   `https://<your-username>.github.io/demo-flow-builder/`

The deploy workflow builds on every push to `main`. The site is public (link-only privacy).

## How to run the workshop (1 minute)

1. **Discover**: capture journey name, persona, goal, lifecycle stages, trigger and KPIs. Quick-pick suggestions help the room get started; the navy route card mirrors answers live.
2. **Define**: walk the 13 rules questions. Each has a *Why we ask* explainer and an example to start from. Switch to **One question at a time** for the projector. Answers land on the capture board as sticky notes.
3. **Build**: click blocks on the left shelf to add the next step (they connect automatically), or drag them. Hover a block to learn what it does and what to ask the room. The **Check** tab lists flow basics (one way in, a goal, both paths on every decision, no dead ends).
4. **Walk the journey**: follow one customer through the flow. The room picks a branch at each decision, the canvas follows along, and paths that stop without a Goal or End are flagged as gaps (with a one-click fix).
5. **Review**: readiness summary, the main path as a timeline, rules, follow-ups and a plain-language to Marketing Cloud Next mapping. Print to PDF, copy a summary or export JSON.

**Facilitator aids** (top right): Glossary (plain language to MCN terms), Present (bigger type, quieter chrome), and a menu with Load merchant example, Session tips and Watch for.

Keyboard on the canvas: `Delete` selected block · `Ctrl/Cmd+Z` undo · `Ctrl/Cmd+Shift+Z` or `Ctrl+Y` redo · `Esc` deselect.

## Stack

- Vite + React + TypeScript
- Zustand (persisted)
- React Flow (`@xyflow/react`) for the journey canvas
- asUgo brand tokens (teal / navy)

## Sample data

The merchant onboarding example is **fictitious** demo content for workshops only.
