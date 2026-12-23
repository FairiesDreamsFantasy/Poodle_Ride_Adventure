# Rider Mobile Portrait, Touch, and Controller Router (`pra_rdr_ctrl_*`)

## Scope
Unified input arbitration kernel for mounted riders across Mobile Portrait (`Phone` / `Tablet`) touchscreens, hardware gaming controllers (Xbox, Nintendo), Cedella numeric-keypad emulated joysticks, and discrete arrow keys.

## Protected Architecture Invariants
- **Controller `"A"` Dual Binding**: Hardware controller `"A"` acts scientifically as both `Jump` and `Interact`, resolving interactive prompts first when inside an interactable radius and otherwise executing jump kinematics.
- **Auto-Hide Touch Controls**: Touchscreen deck automatically hides whenever a physical keyboard or controller connects, and restores when disconnected.
- **"Touch Commands" Modal Exclusivity**: The `"Touch Commands"` modal button is exposed exclusively on mobile phones and tablets, never on desktop builds.
- **Cedella vs. UI Arrow Mode**: Numpad (`1, 2, 3, 4, 6, 7, 8, 9`) provides non-snapping continuous travel and `180 deg/s` rotation; standard arrow keys route strictly to UI navigation on Storybook/Inventory overlays.

## Protection Notice
Protected under 20000% Ultra-Broad Protections (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).
