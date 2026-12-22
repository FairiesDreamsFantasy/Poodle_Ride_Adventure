# Mobile Portrait Tablet Play Area Agents Guidelines (2000% Ultra-Broad Protection)

This directory (`src/System/UI/Play_Area/Mobile_Portrait/Tablet/`) contains the dedicated giant-handheld / arcade-like Portrait Play Area for tablets (iPad, Android tablets, and large touchscreens with short side `>= 600px`).

## Protected Architectural Rules
- **Zero Speaker Grills**: Never render decorative speaker grills on the tablet portrait chassis.
- **Landscape Preservation**: Must never mount or interfere with Landscape Play Area layouts (including iPad Landscape with physical keyboard).
- **HUD Strictly Above Canvas**: The HUD bar must always remain positioned strictly above the `<canvas id="game-canvas">` element (v0.9.9.7 / `AGENTS.md` compliance).
- **Left Landing Button & Collapsible Menu**: `"Poodle Ride Adventure"` sits on the left of the collapsible menu bar.
- **Retro Default + Mode Switch**: Defaults to `'retro_upper_landscape'` with a live toggle to `'full_vertical'`.
- **Non-Scrolling Container**: Strictly `h-[100dvh] overflow-hidden touch-none`.
- **Auto-Hide Touch Controls**: Automatically hides the touchscreen deck when a physical keyboard or gaming controller is connected.
