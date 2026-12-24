# Mobile Portrait Play Area Agents Guidelines (2000% Ultra-Broad Protection)

This directory (`src/System/UI/Play_Area/Mobile_Portrait/`) cleanly separates Mobile Portrait Play Area layouts (`Phone/` and `Tablet/`) from the standard Landscape Play Area so orientation confusion and unintentional cross-layout regressions are prevented.

## Protected Architecture
- `Phone/` — Regular handheld portrait layout (short side `< 600px`).
- `Tablet/` — Giant handheld / arcade-style portrait layout (short side `>= 600px`, zero speaker grills).
- `PortraitPlayAreaShell.tsx` — Shared non-scrolling (`100dvh`, `overflow-hidden`, `touch-none`) shell enforcing HUD-above-canvas, left-aligned `"Poodle Ride Adventure"` button, collapsible menu bar, Retro Upper-Landscape default with Full-Vertical switch, and automatic touchscreen visibility switching.
