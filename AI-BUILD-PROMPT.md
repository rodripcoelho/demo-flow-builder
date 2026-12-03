# AI Build Prompt — Interactive Flow Discovery Demo (Salesforce Marketing Cloud Next)

> Copy everything below the line into Cursor / Claude / ChatGPT to build the website.

---

## Role

You are a senior frontend engineer and UX designer. Build a **single-page interactive demo website** that asUgo consultants use in a live client workshop to co-design a Salesforce Marketing Cloud Next (MCN) **Flow** from the client’s own use case.

The goal is **not** a full Journey Builder clone. It is a **discovery + visual storytelling tool**: clients drag simple blocks, answer guided questions, and leave the session with a clear picture of how their scenario would work in MCN Flows.

---

## Product name & framing

- **Name:** Flow Studio (or “asUgo Flow Canvas”)
- **Tagline:** Design your Marketing Cloud Next flow together — visually, in plain language.
- **Audience:** Business stakeholders + marketing ops in a facilitated workshop (projector / large screen + facilitator laptop).
- **Tone:** Consulting workshop tool — clear, calm, collaborative. No jargon walls. Every technical MCN concept has a plain-language label first.

---

## Brand & visual design (asUgo)

Use this palette strictly:

| Token | Hex | Use |
|-------|-----|-----|
| Teal primary | `#00BAD7` | Primary CTAs, stage bar, numbered circles, highlights |
| Teal mid | `#05A8C7` | Secondary accents |
| Teal dark | `#027C93` | Borders, solid fills with white text |
| Navy | `#133C75` | Titles, key callouts, sidebar headers |
| Near black | `#1A1A1A` | Body text |
| Grey mid | `#595959` | Captions, helper text |
| Tint light | `#F0FAFB` | Panel backgrounds, canvas wash |
| White | `#FFFFFF` | Cards, page background |

**Look & feel**
- Clean corporate consulting aesthetic (match asUgo workshop posters).
- Soft teal gradients / tint panels — not flat sterile white everywhere.
- Expressive typography (avoid Inter/Roboto/Arial/system defaults). Prefer something like **DM Sans** or **Plus Jakarta Sans** for UI + a slightly stronger display weight for titles.
- Rounded cards with light borders; no heavy multi-layer shadows; no purple gradients; no dark mode.
- Motion: subtle — block drop bounce, connector draw-in, stage highlight pulse, panel slide. 2–3 intentional motions only.
- Responsive: desktop-first (workshop laptop + projector). Usable down to ~1280px. Tablet OK. Mobile is secondary (read-only summary is enough).

Footer: small “Salesforce Partner · asUgo” mark. Copyright © asUgo.

---

## Core user journey (workshop modes)

The app has **4 guided stages**. A progress stepper at the top shows: `1 Discover → 2 Define → 3 Build → 4 Review`. Facilitator can jump freely.

### Stage 1 — Discover (use case intake)
Capture the client’s scenario before any blocks appear.

**Fields (left column form + right “live preview card”):**
1. Journey / flow name
2. Persona (who is this for?)
3. Business goal (1–2 sentences) — *e.g. “Bring every new merchant from contract signature to first transaction”*
4. Lifecycle stage focus (multi-select chips from the lifecycle bar below)
5. Primary trigger in plain language — *e.g. “Contract status changes to Signed”*
6. Success looks like (KPIs free text)

**Lifecycle bar** (persistent header across stages 2–4):

| Stage | Example milestones |
|-------|--------------------|
| Awareness | Awareness & Education |
| Consideration | Needs Definition & Simulation |
| Conversion | Application KYC/KYB & Approval · Contract Signature |
| Onboarding | Welcome & Installation · Activation & First Transactions |
| Service | Usage & Support |
| Loyalty & Growth | Relationship & Renewal · Expansion & Value-added services |

Highlight the stages the user selected. Clicking a stage filters suggested sample blocks later.

**CTA:** “Start defining rules →”

### Stage 2 — Define (rules & interactions)
Two-panel discovery inspired by the “Flow Rules & Interactions” workshop slides.

**Left sidebar — Why it matters + Rules to define (pill chips):**
Entry · Exit · Re-entry · Exclusion · Suppression · Frequency · Priority · Actions · Eligibility · Ownership · Timing · Integrations

Clicking a pill scrolls/focuses the matching question group.

**Main panel — Guided questions** (answerable as short text / chips / yes-no; autosave):

**Rules & interactions (1/2)**
1. What should this flow/journey achieve?
2. What triggers entry: form, event, CRM change, segment, specific data or date? *(example: contract signature event)*
3. Where is that trigger recorded, and how do we capture it?
4. When does a contact leave the journey? *(goal met, SQL/segment, opt-out, …)*
5. Can a contact re-enter, and after how long / under which conditions?
6. Which decisions or branching rules are needed inside the journey?
7. Which actions run at each step (email, record update, notification, task, …)?
8. Are there waiting periods, timing rules, or business-hour constraints between steps?

**Rules & interactions (2/2)**
9. What should happen if a customer becomes ineligible while already in the journey?
10. Do any steps require data from or updates to external systems?
11. Who will own and maintain the flow after go-live?
12. What is the weekly email limit per contact, and which journey wins when two messages compete?
13. How many emails should the journey send, and how many days apart?

Show answers as **coloured sticky notes** accumulating in a “Capture board” strip so the room sees progress.

**CTA:** “Build the flow on the canvas →”

### Stage 3 — Build (drag-and-drop Flow Canvas) ⭐ main demo surface

Layout mirrors the workshop **Flow Canvas** poster:

```
┌──────────────────────────────────────────────────────────────────┐
│  Lifecycle stage bar (selected stages highlighted)               │
├──────────────┬───────────────────────────────┬───────────────────┤
│ LEFT PANEL   │   CENTER CANVAS               │ RIGHT PANEL       │
│ Journey Goal │   Flow – Journey Steps        │ Channels          │
│ Audience     │   (drag-and-drop workspace)   │ Journey Rules     │
│ Personalisation│                             │ KPIs              │
│ Data reqs    │                               │                   │
├──────────────┴───────────────────────────────┴───────────────────┤
│ BOTTOM: Block palette (draggable)                                │
└──────────────────────────────────────────────────────────────────┘
```

#### Left panel (editable text blocks)
- **Journey Goal**
- **Audience** — entity, persona, segment
- **Personalisation** — fields used (sector, language, account owner…)
- **Data Requirements** — fields, events, consent filters

Pre-fill from Stage 1–2 answers where possible; still editable.

#### Right panel
- **Channels** — toggle chips: Email · SMS · Push · Sales/support task · In-app (start with Email + Sales/support task on for the sample)
- **Journey Rules** — checklist summaries pulled from Stage 2:
  - Entry trigger
  - Exit
  - Re-entry (yes/no + delay)
- **KPIs** — editable list (“What does success look like?”)

#### Center canvas — drag-and-drop flow
- Large dashed drop zone titled **“Flow – Journey Steps”**
- Helper text: *“Branches on engagement, score or data. Actions (send email, hand to sales, …)”*
- Vertical “happy path” spine with optional side branches (Yes continues down; No branches right) — matches MCN Flow Builder storytelling.
- Connectors with arrows; labels on decision edges (`Yes` / `No`, `Event occurs` / `Timeout`).
- Click a block → side inspector to edit label, description, timing, channel.
- Delete, duplicate, reorder.
- Zoom / fit-to-screen controls; undo/redo.

#### Block palette (bottom or left drawer)

| Block type | Colour / icon | Plain-language name | MCN mapping (tooltip) |
|------------|---------------|---------------------|------------------------|
| Start / Entry | Green circle · play | Entry trigger | Flow entry source |
| Send message | Blue · envelope | Send email / message | Message activity |
| Wait | Orange diamond · clock | Wait (duration or until event) | Wait / Wait until |
| Decision split | Orange diamond · fork | Decision / branch | Decision split |
| Update / Task | Pink · pencil | Update record / create task | CRM action / task |
| Goal met | Pink · check | Goal achieved | Goal / exit path |
| Exit / Stop | Red · stop | End journey | Exit |

Each block on canvas shows:
- **Bold header** — e.g. `D0 — SEND EMAIL`, `WAIT 3 DAYS`, `DECISION`
- **Short description** — plain client language
- Optional **day marker** badge (`D0`, `D3`, `D14`, `D30`, `D60`, `D90`)

**Interactions**
- Drag from palette → canvas.
- Drag existing block to reorder on the spine.
- “+” buttons between nodes to insert.
- Decision blocks auto-create Yes/No (or Event/Timeout) child slots.
- Double-click label to rename inline.

**Sample starter flow (one-click “Load merchant onboarding example”)**  
Pre-populate the merchant welcome flow from the demo slides so the facilitator can show a finished example, then clear / adapt live:

1. **START** — Contract Signed → Welcome email from account owner  
2. **WAIT** until terminal shipped → **EMAIL** “Your terminal is on its way” (+ video)  
3. **DECISION** — Activated within 3 days of delivery?  
   - No → Reminder + setup guide (Email + Sales task)  
   - Yes → continue  
4. **EMAIL** — “Your first payment in 3 steps”  
5. **DECISION** — First transaction within 7 days?  
   - No → Troubleshooting tips (Email + Call task)  
   - Yes → continue  
6. **EMAIL** — Congrats + when the money arrives  
7. **WAIT** 14 days → **EMAIL** Usage tips personalised by sector  
8. **WAIT** 14 days → **EMAIL** D30 CSAT survey  
9. **DECISION** — CSAT high?  
   - No → Service case created  
   - Yes → continue  
10. **EMAIL** D60 value-added services  
11. **GOAL** — Active merchant (D90 update record)  
12. **STOP** — End of onboarding journey  

Also support a **blank canvas** path when the client brings their own scenario.

### Stage 4 — Review (handoff summary)
Generate a polished one-screen / printable summary the client can keep:

1. Scenario snapshot (goal, persona, trigger, channels)
2. Visual mini-map of the flow (read-only)
3. Rules table (entry / exit / re-entry / frequency / ownership)
4. Open questions / risks still unanswered (auto-flag empty Stage 2 fields)
5. “How this maps to Marketing Cloud Next” callout:
   - Flows replace Engagement Studio patterns
   - Entry / wait / decision / message / CRM actions called out in client language
6. Buttons: **Export PDF** · **Export JSON** (flow graph) · **Copy summary** · **Start over**

---

## Facilitator aids (important for live demos)

- **Presenter mode toggle:** larger type, hide editable chrome, keep canvas + key panels.
- **Guiding tips** (collapsible): short coach marks referencing the 6-step interactive session:
  1. Choose a persona  
  2. Select journey steps to work on  
  3. Identify moments of truth  
  4. Fill each box (goal, audience, data, rules, KPIs)  
  5. Build the flow with cards  
  6. Role-play to find gaps  
- **“Watch for” demo chips** (optional overlay): Entry trigger · Wait step · Decision split — for when you switch to a real MCN org demo after this exercise.
- Keyboard: delete selected block, undo/redo (`Cmd/Ctrl+Z`), Esc to deselect.

---

## Content & copy principles

- Always **plain language first**, MCN term in tooltip or small caption.
- Prefer client vocabulary: “welcome email”, “wait until shipped”, “if not activated → remind sales”.
- Empty states with examples, never blank dead ends.
- Validation is soft (amber hints), never blocking mid-workshop.
- All sample data is clearly fictitious.

---

## Technical requirements

**Stack (preferred)**
- Vite + React + TypeScript
- Modern CSS (CSS variables for brand tokens); no UI kit that forces purple/Material look
- Drag-and-drop: `@dnd-kit` **or** React Flow (`@xyflow/react`) for the canvas — React Flow preferred if connectors/branches are easier
- State: React state + context, or Zustand; persist to `localStorage` so a refresh doesn’t kill the workshop
- PDF export: browser print stylesheet **or** html2canvas/jspdf for the Review stage
- No backend required for v1 (fully client-side). Structure code so a later API save is easy.

**Architecture sketch**
```
src/
  components/
    layout/ (Shell, Stepper, LifecycleBar)
    discover/
    define/ (QuestionList, RulePills, CaptureBoard)
    build/  (FlowCanvas, BlockPalette, BlockNode, Inspector, SidePanels)
    review/
  data/ (sampleMerchantOnboarding.ts, questions.ts, lifecycle.ts)
  store/
  styles/ (tokens.css)
  App.tsx
```

**Data model (minimum)**
```ts
type FlowProject = {
  meta: { name: string; persona: string; goal: string; stages: string[] };
  answers: Record<string, string>; // discovery Qs
  panels: { audience: string; personalisation: string; dataRequirements: string; kpis: string[]; channels: string[] };
  rules: { entry: string; exit: string; reentry: string };
  graph: { nodes: FlowNode[]; edges: FlowEdge[] };
};
```

**Quality bar**
- TypeScript strict; accessible labels on controls; focus rings.
- Works offline after first load (static hosting friendly).
- README with `npm install && npm run dev`, and a 1-minute “how to run the workshop” section.

---

## Acceptance criteria (definition of done)

1. Facilitator can go Discover → Define → Build → Review without leaving the page.
2. Client can drag Entry / Email / Wait / Decision / Task / Goal / Exit blocks onto a canvas and connect Yes/No branches.
3. Side panels stay in sync with discovery answers.
4. One-click load of the **merchant onboarding** sample flow.
5. Review stage produces a shareable summary + JSON export of the graph.
6. Visual design matches asUgo teal/navy brand; looks presentation-ready on a projector.
7. No login, no backend, no Salesforce API calls in v1 — this is a workshop canvas that *explains* MCN, not a live org connector.

---

## Out of scope (v1)

- Real Salesforce / MCN API deployment
- User accounts / multi-tenant save
- Full Engagement Studio parity
- SMS/Push content editors
- AI auto-generation of the whole flow (optional v2: “suggest next block”)

---

## Implementation order

1. Scaffold Vite React TS + brand tokens + app shell + stepper  
2. Stage 1 Discover + lifecycle bar  
3. Stage 2 Define questions + capture board  
4. Stage 3 canvas with palette + sample merchant flow  
5. Side panels wired to state  
6. Stage 4 Review + export  
7. Presenter mode, polish motion, README  

Ship a working demo after step 4 if time-boxed; then finish 5–7.

---

## First message to the coding agent

Build this exactly as specified. Start by scaffolding the Vite + React + TypeScript app, applying asUgo brand tokens, and implementing Stage 1 + the shell. Then implement the Flow Canvas (Stage 3) with the merchant onboarding sample so the demo is visually compelling early. Keep copy workshop-friendly and map every block type to a plain-language + MCN tooltip pair.
