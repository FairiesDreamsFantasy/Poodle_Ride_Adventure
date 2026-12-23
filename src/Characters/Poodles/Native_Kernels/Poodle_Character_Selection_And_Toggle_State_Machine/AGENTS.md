# Poodle Character Selection and Toggle State Machine Native Kernels (`pra_pdl_sel_*`)

## Scope
Formal deterministic finite-state machine (FSM) governing Poodle Selection UI navigation, `'BOW'` vs `'Classic'` bark mode toggles, Classic White non-BOW protection, Storybook Decision Zone persistence, Storybook Course auto-switch to Dymond Daisy Qin-Reynolds, and `WandasWarpHouse` return restore.

## Protected Invariants
- **Default Bark Mode**: Crafted poodles (`Abigay`, `Anninne-Amelia`, `Dymond`, `Abigail`) initialize with `'BOW'` elegant bark, toggleable back to `'Classic'` in Poodle Selection.
- **Classic White Bark Lock**: Classic White and `"Classics"` selections MUST resolve to `'Classic_A'` / `'Classic_AA'` and NEVER force modern `'BOW'` synthesis.
- **Decision Zone Persistence**: Warping into `PoodleRideStoryBookDecisionZone` preserves the active poodle.
- **Course Auto-Switch & Restore**: Entering `PoodleRideStoryBookCourse` switches to `Dymond`, saving prior mount; exiting to `WandasWarpHouse` restores the saved mount cleanly.
- **UI Mode Input Isolation**: Arrow keys navigate selection cards only and never drive locomotive velocity while in Selection or Storybook UI modes.

## Protection Notice
Protected under 2000% Ultra-Broad Protections (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).
