# Rider Zero-Fallback Registry and Priscilla Isolation (`pra_rdr_guard_*`)

## Scope
FNV-1a Zero-Fallback disambiguation kernel for all selectable riders (`Fairy-Rider`, `Mary`, `Edward`, `George Blake`, `Angela Blake`, `Sean White`, `Shannon White`, `Femmy`, plus uncategorized `Philip`) and strict Babylonian quarantine enforcement for `Priscilla`.

## Protected Architecture Invariants
- **Zero-Fallback Policy**: Unknown or malformed rider identifiers never coerce to `Fairy-Rider` or any other primary character; they resolve explicitly to `PRA_RDR_KEY_UNKNOWN`.
- **Uncategorized `PHILIP` Integrity**: `philip` remains selectable (`is_selectable = true`) under `UNCATEGORIZED_PRESERVED` without reclassification as `primary`.
- **Babylonian Quarantine (`Priscilla`)**: Any lookup referencing `priscilla` is tagged `PRA_RDR_KEY_PRISCILLA_QUARANTINED` with `allow_primary_mount = false` and `allow_primary_pov = false`, keeping zero shared voice, gait, or physics channels.

## Protection Notice
Protected under 20000% Ultra-Broad Protections (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).
