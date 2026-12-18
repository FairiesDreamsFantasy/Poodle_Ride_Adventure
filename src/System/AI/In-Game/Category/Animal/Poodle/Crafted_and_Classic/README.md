# System / AI / In-Game / Category / Animal / Poodle / Crafted_and_Classic

Dedicated scientific movement, gait, and jump calibration AI for **Crafted** and **Classic** poodles—cleanly organized to prevent spaghetti code, eliminate hardcoded rhythms/fallbacks, and support all future crafted poodles via declarative templates.

> **Strict Babylonian Isolation:** `Olga-Olivia`, `Chloe Joseph Gray-Michaels`, and `Priscilla` are explicitly excluded from this folder and never inherit crafted/classic gait kinematics, Smart Gait, or calibrated running jumps.

## Code Inventory
- **`Templates/` (`CraftedPoodleKinematicsTemplate.ts`)**:
  - Declarative template factory (`createFutureCraftedPoodleProfile`), registry (`CRAFTED_AND_CLASSIC_POODLE_KINEMATICS_REGISTRY`), dynamic registration (`registerCraftedPoodleKinematicsProfile`), and Zero-Fallback resolver (`resolveCraftedClassicKinematics`).
- **`GaitKinematicsAI.ts`**:
  - Single-source `GAIT_KINEMATICS_TABLE`, `resolveEffectiveGait`, `getCalibratedForwardStepFeet`, `getCalibratedReverseStepFeet`, `getCalibratedContinuousSpeedProfile`, and rhythm-adaptive `getCalibratedMovementCooldownMs` (honoring 400ms, 300ms, or any future cadence).
- **`RunningJumpCalibrationAI.ts`**:
  - Tomb Raider 2–inspired gallop run-up tracker (`advanceGallopRunUpState`, `resetGallopRunUpState`, `computeRequiredGallopRunUp`) and scientific jump evaluator (`evaluateCalibratedPoodleJump`).
  - Validates Running Jump ONLY in `'Gallop'` after meeting $N_{\text{req}} = \max(2, \text{round}(1200 / T_g))$ strides & run-up distance; calibrates forward standard jumps for short-burst Gallop and non-gallop gaits (`Canter`, `Trot`, `Walk`, `Slow Walk`, `Very Slow Walk`), and vertical jumps when stationary.
- **`SmartGaitAI.ts`**:
  - `resolveArdenDenisSmartGait`: Exclusive Arden Denis cruise-control Smart Gait hysteresis transitions across `1–100` targetSpeed.
  - `cycleCedellaAdjustableGait`: Exclusive Cedella `W`-key adjustable gait cycler.
- **`index.ts`**: Canonical barrel export.
- **`AGENTS.md`**: Folder protection notice under 10000% Universal Protection.
