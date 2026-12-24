# Primary Eight Rider Roster Kinematics and POV (`pra_rdr_primary_*`)

## Scope
Domain-calibrated biomechanics, saddle mounting kinematics, forward-lean pitch coupling, and first-person POV camera frustum transforms for the 8 Babylon-Free primary riders (`Fairy-Rider`, `Mary`, `Edward`, `George Blake`, `Angela Blake`, `Sean White`, `Shannon White`, `Femmy`).

## Protected Architecture Invariants
- **Compact Riders (`isCompactRider: true`)**: Preserves exact stature for `George Blake` (`52.0 in`), `Sean White` (`39.0 in`), and `Femmy` (`47.0 in`), scaling saddle stirrup drop without squashing poodle geometry.
- **Independent Cranial Head Stability**: Rider leaning pitch affects `rider_y_offset` and POV eye forward vector only; mounted poodle `head_y_offset` remains strictly locked to `poodle_y_offset`.
- **Zero-Fallback Identity**: Every primary rider resolves deterministically via explicit enum and ID mapping with zero fallback to Babylonian riders.

## Protection Notice
Protected under 20000% Ultra-Broad Protections (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).
