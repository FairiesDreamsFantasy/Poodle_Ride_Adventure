# Poodle Cedella Keypad Joystick Kinematics Native Kernels (`pra_pdl_cedella_*`)

## Scope
Precision implementation of the Cedella numeric keypad emulated joystick (`1, 2, 3, 4, 6, 7, 8, 9`) alongside independent discrete arrow-key control.

## Protected Invariants
- **Smooth Rotation**: Numpad 4 and 6 apply continuous angular velocity at `180.0 deg/s` and emit directional compass announcements upon crossing `45.0 deg` octant boundaries.
- **Non-Snapping Movement**: All numeric keypad travel bypasses discrete grid snapping and integrates continuously along `heading_rad`.
- **Arrow Key Independence**: Standard arrow keys retain discrete `45.0 deg` snapping turns with announcement triggers without disrupting Cedella continuous vector state.

## Protection Notice
Protected under 2000% Ultra-Broad Protections (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).
