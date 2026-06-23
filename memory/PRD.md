# Lifeline — Life Map (PRD)

## Original Problem Statement
A software that lets you create your life map. Think of it like an Obsidian diagram with two major components: EXTERNAL on the right and INTERNAL on the left. Birth is in the middle from which you draw all the lines of your life path and then create bubbles in which you write the most important milestones. It is a mental health helping tool.

## User Choices (verbatim)
- Free-form canvas (drag/zoom, draw bubbles anywhere)
- No login — save locally in browser only
- No AI — just the mapping tool
- Rich milestone details: title, date, description, emotion/mood tag, photo upload, tags
- Calm/therapeutic visual style

## Architecture
- **Frontend-only app**. React (CRA + craco). No backend persistence — everything lives in `localStorage` under key `lifemap.v1`.
- Custom canvas: pannable + zoomable transformed world layer (CSS `transform: translate/scale`) with HTML pill nodes and an inner SVG layer for bezier connections.
- Tailwind + Shadcn UI primitives (Sheet, Dialog, AlertDialog, Dropdown, Input, Textarea, Button, Badge, Toaster/Sonner).
- Fonts: Cormorant Garamond (serif headings) + Figtree (body).
- Photo storage: base64 data URLs inside `localStorage` (3MB upload cap).
- Export: JSON (full state) + PNG (via `html2canvas`).

## Core User Flow (Implemented)
1. First launch → calm welcome dialog explains Internal / External split.
2. User clicks **Add milestone** → chooses Internal (inner world) or External (outer world). New pill is placed in a gentle fan around Birth on the chosen side.
3. Editor slides in from the right (Shadcn Sheet) with rich fields: title, date, emotion swatches (joy / peace / growth / sadness / fear / anger / reflective), description, photo upload, tags. There's also a *flip side* action.
4. User drags pills anywhere on the infinite canvas. Crossing the center line auto-flips Internal ↔ External.
5. Curved bezier lines connect each milestone back to Birth.
6. Pan by dragging the background; zoom with wheel or +/- buttons; re-center via toolbar.
7. Toolbar: Export PNG, Export JSON, Import JSON, Clear (with confirm).
8. State auto-saves to `localStorage` on every change; reloading restores the full map.

## Implemented (Feb 2026)
- ✅ Welcome dialog + first-launch flag
- ✅ Birth node anchored at world origin (0,0) with breathing glow animation
- ✅ Free-form pan/zoom canvas with cursor change
- ✅ Add Internal / External milestones via dropdown
- ✅ Curved SVG bezier connection lines from Birth to every milestone
- ✅ Rich milestone editor (Sheet): title, date, emotion picker, description, photo upload (base64), tags
- ✅ Emotion color legend bottom-left
- ✅ Internal/External labels + subtle vertical divider + tinted halves
- ✅ Drag milestones (auto side-flip across center, snaps to internal/external)
- ✅ Export PNG (html2canvas) + Export/Import JSON
- ✅ Clear-map confirmation
- ✅ localStorage persistence
- ✅ data-testid coverage on every interactive element

## Files
- `src/App.js`, `src/index.css`, `src/App.css`
- `src/pages/LifeMap.jsx` (main canvas + state)
- `src/components/canvas/MilestoneNode.jsx`
- `src/components/canvas/Connections.jsx`
- `src/components/canvas/MilestoneEditor.jsx`
- `src/components/canvas/CanvasToolbar.jsx`
- `src/components/canvas/Legend.jsx`
- `src/components/canvas/WelcomeDialog.jsx`
- `src/lib/emotions.js`, `src/lib/storage.js`

## Backlog (P1 / P2)
- P1: Custom parent linking (connect milestone → milestone, not only to Birth) for sub-branches / chapters
- P1: Search & filter by emotion or tag
- P1: Timeline view (chronological list of milestones)
- P2: AI reflections (optional) using Claude — pattern surfacing, journaling prompts
- P2: Cloud sync (auth + Mongo) for cross-device life maps
- P2: Share read-only link of a sanitized map
- P2: Multiple maps (e.g., "Relationships map", "Career map")

## Next Tasks
- Gather user feedback after first use
- Consider P1: milestone → milestone connections so users can branch chapters of life
