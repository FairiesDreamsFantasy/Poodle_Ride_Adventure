# Poodle Audio Graph Formant Synthesis Bank Native Kernels (`pra_pdl_synth_*`)

## Scope
Four-formant ($F_1..F_4$) parallel-cascade acoustic vocal-tract synthesizer paired with a Liljencrants-Fant glottal excitation source and per-poodle pitch scaling.

## Protected Constants
- **Abigay Rose Kone**: Main yip gain fixed at `0.5125` (+2.5% above `0.500` baseline).
- **Anninne-Amelia Rose Julisus**: Standardization `"A"` scaled formant pitch ratio `1.04`.
- **Dymond Daisy Qin-Reynolds**: Standardization `"AA"` warm tone (`F0 = 330 Hz`, pitch scale `0.94`).
- **Abigail Marigold Kenyatta**: Standardization `"A"` slender voice (`F0 = 385 Hz`, pitch scale `1.09`).
- **Classic White / Classic_A / Classic_AA**: Authentic vintage synthesis curve without modern BOW pitch warp.
- **Babylonian Exclusion**: Rejected from crafted formant filter bank (`gain = 0.0`).

## Protection Notice
Protected under 2000% Ultra-Broad Protections (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).
