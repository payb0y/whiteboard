# Practice board + guided tour — implementation plan

**Goal:** a guided tour (driver.js) that teaches PDF import, ruler calibration and Vrij Tracé on a
practice board that is never saved, opened over the user's own board.

**Design (approved 2026-11-20):** mockup https://claude.ai/artifact/ACUjLx3fAe7r8c6qyLYfYH (v2).
UI text Dutch, hardcoded like `vrijtrace/strings.ts`.

## Architecture

- The practice board is its **own page** (`/apps/whiteboard/practice`), shown in a full-screen
  iframe over the current board. Reason: the fork keeps one editor jotai store per page
  (`editor-jotai.ts` `editorJotaiStore`), so two boards on one page would share library and sidebar
  state; a separate page shares nothing (no sync, IndexedDB, collab, personal library writes).
- The practice page renders `PracticeBoard` (plain `<Excalidraw>` with pdfApiUrl, 30 MB limit,
  Vrij Tracé, library read via a session-authenticated `practice/library` route). No onChange
  persistence, no onLibraryChange.
- The tour lives in the practice page: driver.js 1.3.1, steps advance on facts derived from
  `excalidrawAPI.onChange` (pdfImport, isPdf page, pdfCmPerPx, activeTool, trench/tree elements,
  activation) and on the calibration dialog appearing in the DOM.
- Canvas targets (the page, its scale bar) are highlighted through a "ghost" div kept over the
  element's screen rect (pointer-events: none, so drawing passes through).
- A fictional sample plan (`img/practice/voorbeeldtekening.png`, known 10 m scale bar) can be
  placed instead of importing; chapters 2 and 3 start from it (3 with the scale already set).
  Calibration on the sample is checked against the bar (±10 %); wrong → explain, offer redo.
- Main board: menu item **Rondleiding** opens the overlay; a welcome card on first open, once per
  user (`tourSeen` user value, initial state from LoadViewerListener, set via settings/personal).
  "Sluiten" in the practice page posts `whiteboard-practice-close` to the parent.

## Tasks

1. Fork: `data-testid`s — `vt-bar`, `vt-activate`, `vt-overview`, `data-item-id` on library units.
2. Sample plan asset (SVG drawn by us → PNG via Chromium) + its scale-bar geometry constant.
3. PHP: `PracticeController` (`practice` page, `practice/library`), template, routes;
   `tourSeen` in ConfigService / SettingsController / LoadViewerListener; PHP unit test.
4. Frontend: `practice` runtime in main.ts; `src/practice/` — PracticeBoard, samplePlan, facts
   (pure, unit-tested), tour steps, strings; driver.js dependency.
5. Main board: menu item, welcome card, overlay iframe + close message.
6. Build (fork + whiteboard), lint, tests, real-browser walk-through on dev; then report.
