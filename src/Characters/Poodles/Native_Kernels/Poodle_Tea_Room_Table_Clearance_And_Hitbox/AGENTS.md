# Poodle Tea Room Table Clearance and Doorway Hitbox Native Kernels (`pra_pdl_tea_*`)

## Scope
Geometric swept-circle navigation, OBB clearance envelopes, and accessible doorway threshold collision solvers tailored to the Tea Room interior in Rasta-Manor.

## Protected Bug-Tracking Constraints
- **East & South Doors Accessible**: Both East and South doorway trigger thresholds span `30.0 ft` to `40.0 ft` for reliable mounted poodle hitbox capture.
- **Table Clearance (`Y = 200` Corridor Protected)**: Tea Room tables are validated to keep a clear horizontal travel corridor around `Y = 200.0` so mounted poodles never snag during East-West transit.

## Protection Notice
Protected under 2000% Ultra-Broad Protections (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).
