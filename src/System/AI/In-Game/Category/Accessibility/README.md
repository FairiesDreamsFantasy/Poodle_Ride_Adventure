# System/AI/In-Game/Category/Accessibility

Master barrel and subsystem root for all in-game blind-accessibility AI engines, narration compilers, spatial radar scanners, and multi-tap forward raycasting telemetry in **Poodle Ride Adventure**.

## Architecture & Directory Map
- **`index.tsx`**: Master barrel re-exporting `./Narration`, `./Narration/Position`, `./Narration/Arena`, `./Radar`, and `./Key_Taps/Forward_Obstacle`.
- **`Key_Taps/`**: Multi-tap forward boundary, doorway, barrier, obstacle, and 3-lane track distance telemetry (`Cedella a-a-a`, `Arden Denis u-u-u`).
- **`Narration/`**: Modular narration engines covering `Arena/`, `Rooms/`, `Position/`, `Animal/`, `Rider/`, and `Welcome_Message/`.
- **`Radar/`**: Real-time `SpatialHashGrid` + `quickSort` spatial radar (`InGameRadarScanner`) for coins, obstacles, landmarks, AI hotspots, and boundaries.
- **Native Polyglot Companion Suite**: `PolyglotBridge.ts`, `PolyglotBridge.cs`, `polyglot_kernel.c`, `polyglot_engine.cpp`, `polyglot_kernel.py`, `polyglot_safe.rs`, `polyglot_runtime.go`, `polyglot_kernel.wat` (60Hz frame accumulator micro-kernel).
- **Protection Notice**: `AGENTS.md` (protected under 2000% Ultra-Broad Protections).

## Primary Consumers
- `src/System/AI/In-Game/Category/index.tsx` (re-exports all accessibility modules).
- `src/System/Keyboards_and_Controllers/Keyboard/` (`Multitap/General`, `Cedella`, `Arden_Denis`, `Global`).
- `src/System/AI/In-Game/Category/UI/Play_Area/Lifecycle/SessionEffects.ts` & `src/System/Engine/index.tsx` (`WelcomeMessageEngine`).
- `src/System/UI/Rider_Selection_Screen/Description/index.tsx` & `src/System/UI/Initial_Mount_Selection_Screen/Description/index.tsx`.
