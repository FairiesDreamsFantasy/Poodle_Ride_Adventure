# Poodle Quadruped Spine and Stair/Slope IK Native Kernels (`pra_pdl_spine_*`)

## Scope
Continuous thoracic-lumbar spline kinematics, 4-limb shoulder/hip elevation adaptation across ramps and stairs (including the 19.5-ft Tarcist Sky Ramp and Rasta-Manor stairs), and strict cervical Head Stability locking (`head_y == poodle_y`).

## Protected Invariants
- **Head Stability**: Cervical compensation angle adjusts automatically for slope pitch so head world elevation tracks `poodle_y` without sagging under `rider_lean_y`.
- **19.5-ft Sky Ramp Preservation**: Sky Ramp slope verification checks strictly enforce the `19.5 ft` Tarcist Sky Ramp width boundary.

## Protection Notice
Protected under 2000% Ultra-Broad Protections (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).
