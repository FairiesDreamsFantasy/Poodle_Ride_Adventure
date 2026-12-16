# Accessibility / Radar

In-game spatial radar scanner (`InGameRadarScanner`) using `SpatialHashGrid` spatial indexing and deterministic `SortingAndSearching.quickSort` to scan and narrate nearby game entities along calibrated distance horizons.

## Code Inventory
- **`index.tsx`**:
  - Exports `RadarHorizon` (`'Immediate' | 'Near' | 'Mid-Range' | 'Far'` at `<=25ft`, `<=100ft`, `<=350ft`, `>350ft`), `RadarDetection`, `RadarScanReport`, and `InGameRadarScanner`.
  - `InGameRadarScanner.projectTrajectory(state, secondsAhead = 2)`: Computes future `(x, y, distanceFeet)` along current heading and speed.
  - `InGameRadarScanner.scan(state, rangeFeet = 500)`: Indexes uncollected coins, upcoming course obstacles (distance-spine & coordinate tracks), architectural obstacles via `evaluateObstacleProximityAI`, Foyer/Cellar Tarcist & mirror landmarks, AI-Generated `SmartArena` doorways/portals/hotspots, and either Goal Gate milestones or raycasted forward perimeter walls.
- **Polyglot Companion Suite** & **`AGENTS.md`**.

## Narration Outputs & Callers
- **Caller**: `src/System/Keyboards_and_Controllers/Keyboard/Arden_Denis/index.tsx` (`InGameRadarScanner.scan(state)`).
- **Summary Format**:
  - `"Radar scan in <area>: Active lane: Lane <n> of 3 (<label>, 5 feet wide). Nearest: <label> at <dist> feet (<horizon>); ..."`
  - Or `"Radar scan in <area>: ... Path clear within 500 feet."`
