# System/AI/Category/UI

UI state, filtering, pagination, and bark-preview routing helpers for the pre-gameplay selection screens in **Poodle Ride Adventure**.

## Contents
- **`AGENTS.md`**: Directory protection notice enforcing 2000% ultra-broad protections.
- **`index.ts`**: Barrel exporting `./RiderSelectionAI` and `./InitialMountSelectionAI`.
- **`RiderSelectionAI.ts`**: Tab filtering (`Babylon-Free` vs. `Uncategorized`), 8x6 checked-quilt configuration (`RIDER_SELECTION_QUILT_CONFIG` with `speechEnabled: false`), and deterministic pagination (`paginateSelectionItems`).
- **`InitialMountSelectionAI.ts`**: Mount species/category types (`MountSelectionTab`, `MountSelectionDescriptor`), tab filtering (`Crafted`, `Classic`, `Custom`), page size (`MOUNT_SELECTION_PAGE_SIZE = 12`), and authentic bark request routing (`buildMountBarkRequest` — `'BOW'` for crafted poodles, `'Classic_A'` for Classic White Poodle, isolated non-elegant flag for Olga-Olivia).
