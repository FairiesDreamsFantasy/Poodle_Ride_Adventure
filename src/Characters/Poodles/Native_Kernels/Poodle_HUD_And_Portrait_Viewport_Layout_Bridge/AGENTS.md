# Poodle HUD and Portrait Viewport Layout Bridge Native Kernels (`pra_pdl_hud_*`)

## Scope
Deterministic geometric layout solver for HUD-above-canvas (`v0.9.9.7`) and Mobile Portrait (`Phone` / `Tablet`) viewport partitioning without scrolling.

## Protected Architecture Invariants
- **HUD Strictly Above Canvas (0.9.9.7)**: `hud_bottom_px <= canvas_top_px` across every viewport preset (Desktop, Tablet Portrait, Phone Portrait, Retro Handheld Upper-Screen Mode, Full Vertical Mode).
- **Touchscreen Auto-Toggle**: When a physical keyboard or gamepad controller connects, `touch_deck_visible` toggles to `false` automatically and restores when disconnected.
- **No Scrolling In Play Area**: All interactive regions fit strictly inside `viewport_height_px` without overflow.

## Protection Notice
Protected under 2000% Ultra-Broad Protections (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).
