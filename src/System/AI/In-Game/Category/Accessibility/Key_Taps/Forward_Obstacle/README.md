# Accessibility / Key_Taps / Forward_Obstacle

Unified forward boundary, doorway, course milestone, obstacle, and 3-lane telemetry engine powered by deterministic 2D geometric raycasting (`RaycastingEngine`) and live `PlaceResolverGeneralEngine` dimensions (zero static `2000x2000` fallbacks).

## Code Inventory
- **`index.ts`**:
  - Exports `ForwardNavigationTarget` (`aheadText`, `obstacleMsg`, `laneMsg`, `progressMsg`, `nearestDistanceFeet`) and `computeForwardNavigationTarget(state: GameState)`.
  - Combines preserved Level 0 Manor/Exterior doorway algorithms (`FoyerFloorAlgorithms`, `RuggedPlayFieldAlgorithms`, `SimulatedGardenAlgorithms`, `MeditationHallAlgorithms`, `ArcadeAlgorithms`, `GymAlgorithms`) with `CourseGraphEngine` distance-spine milestones, `castForwardSpatialRay(...)`, bidirectional upcoming-obstacle detection, and axis-aware 3-lane / strafing telemetry.
  - Strictly preserves Foyer constants (`SW_RECT_X_MAX`, `SW_RECT_Y_MAX`, `RAMP_Y_MAX`).
- **`SpatialRayTargets.ts`**:
  - Exports `SpatialFeatureKind` (`barrier | door | gate | archway | mirror | ramp | hotspot | obstacle | boundary`), `SpatialRayHitResult`, and `castForwardSpatialRay(state, width, height)`.
  - Resolves perimeter walls, AABB obstacles (including `RHINO_BARRIER`, `CELLAR_ENTRANCE_SQUARE_MIRROR`, and Smart Arena `interiorWalls`), doorway/gate/archway line segments (`SelectorHouse`, `Foyer`, `FrontPorch`, `BackPorch`, `Garden`, `AIGeneratedLevel` / `ai_gen_*`), and circular AI hotspots.
- **Polyglot Companion Suite** & **`AGENTS.md`**.

## Narration Patterns & Key Triggers
- **Trigger**: `src/System/Keyboards_and_Controllers/Keyboard/Multitap/General/index.tsx` (`Cedella a-a-a`, `Arden Denis u-u-u`) feeding into `buildPositionReport(...)`.
- **Example Outputs**:
  - `"A barrier (<label>) is <dist> ahead."` / `"The <mirror|door|archway|gate> is <dist> ahead."`
  - `"The Goal Gate is <dist> ahead along the track."` (`" Main 3-lane track opens in <dist>."` / `" Goal zone is <dist> ahead."`)
  - `" Next <type> is <dist> ahead."` / `" Raycast detected <hotspot> <dist> ahead."`
  - `" Calibrated Path Position: Lane <n> of 3 (<label>, <width> wide)."`
