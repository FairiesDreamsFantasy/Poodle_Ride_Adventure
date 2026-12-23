# Replay_Telemetry_And_Determinism_Auditor Native Kernels — Protection Notice

## 2000% Ultra-Broad Protection & Craftsmanship Directive
This directory is part of `src/System/Engine/Native_Kernels/` for **Poodle Ride Adventure** and is protected under 2000% Ultra-Broad Protections.

### Scientific Scope
- **Deterministic Input Command Recorder & RLE Codec**: Fixed-size 60 Hz input bitmask stream with run-length encoding for reproducible bug reproduction and QA playback.
- **Rolling Simulation State-Hash Verifier**: FNV-1a 64-bit canonical quantization of `(tick, area_id, poodle_id, x_ft, y_ft, z_ft, heading_deg)` detecting cross-device floating-point divergence.
- **Frame-Time Jitter & Percentile Histogram**: Exact online P50 / P95 / P99 frame-time estimator and missed-vblank counter (strictly internal diagnostics — NEVER rendered as telemetry clutter in the player UI).

### Protection Rules
- Do NOT surface telemetry, system logs, or debug counters in the player UI.
- All files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
