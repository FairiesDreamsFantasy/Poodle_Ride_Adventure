# Accessibility / Narration / Position

Calibrated distance formatting, compass bearing telemetry, 3-lane status strings, area display-name resolution, and full position-report generation.

## Code Inventory
- **`index.tsx`**:
  - `formatDistance(val, system)`: Converts feet into singular/plural Imperial (`inches`, `1 Foot`, `feet`) or Metric (`centimeters`, `meters` at `0.3048 m/ft`).
  - `formatCompassBearing(rotationDeg, direction, includeDegrees)`: Returns cardinal label or `<direction> (<deg> degrees)`.
  - `formatLaneStatus(state)`: Reports calibrated lane index, count, label, and per-lane width when on path courses or when strafing is active.
  - `resolveAreaDisplayName(state)`: Resolves human-readable area titles (including `Floor Foyer` vs `Sky Foyer`, `Allison's Manor`, `The Grand Playground`, AI-Generated sector index + `(gridCol,gridRow)`, and `PlaceResolverGeneralEngine` fallback).
  - `buildPositionReport(state, aheadSummary, obstacleMsg, laneMsg, progressMsg)`:
    - On distance-spine arenas (`CourseGraphEngine.hasDistanceSpine`), reports pure scalar arc distance (`forwardText of totalText (pct%, remText remaining)`) without leaking raw X/Y coordinates.
    - On exploratory arenas, reports rounded `X, Y` (and optional radar degree telemetry when `announceDegreeAngleWithinPosition` is enabled), appended with `aheadSummary`, `obstacleMsg`, `effectiveLaneMsg`, and `progressMsg`.
- **Polyglot Companion Suite** & **`AGENTS.md`**.

## Primary Consumers
- `src/System/Keyboards_and_Controllers/Keyboard/Multitap/General/index.tsx` (`a-a-a` / `u-u-u`).
- `src/System/AI/In-Game/Category/Accessibility/Key_Taps/Forward_Obstacle/index.ts` (`formatDistance`).
