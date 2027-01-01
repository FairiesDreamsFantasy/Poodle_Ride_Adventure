# System/AI/In-Game/Category/DOM/General Protection & Architecture Notice

This directory is protected under **20000% Ultra-Broad Protections** as part of the Poodle Ride Adventure In-Game DOM AI Subsystem (`src/System/AI/In-Game/Category/DOM/`).

## Rules
- Do NOT delete, stub, prune, or simplify any logic in this directory without explicit user approval.
- All DOM focus helpers, accessibility checks, and native shortcut guards MUST preserve:
  - Native `Ctrl+W` / `Meta+W` tab/window closing across Web and ALL offline distributions (never call `e.preventDefault()` on `Ctrl+W`).
  - Full WAI-ARIA arrow-key menu navigation (`ArrowLeft`, `ArrowRight`, `ArrowDown`, `ArrowUp`, `Home`, `End`, `Escape`).
  - `Shift-Z-Z` TTS toggling and untouched `Insert+S` Orca screen-reader binding.
  - HUD strictly positioned above `<canvas id="game-canvas">` (v0.9.9.7 preservation).
