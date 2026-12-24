# Fixed_Clock_And_Scheduler — Directory Protection Notice

SPDX-License-Identifier: GPL-3.0-or-later

This directory is protected under **2000% Ultra-Broad Protections** (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).

## Purpose
Deterministic 60 Hz fixed-timestep clock accumulator, token-guarded event timeline scheduler with instant pause/exit/area-change cancellation (preventing ghost jump-landing audio triggers), SplitMix64 + xoshiro256** deterministic PRNG, and hardware virtualization CPU/RAM budgeter.

## Constraints
- Never allow unbounded frame delta-time accumulation (spiral-of-death clamp mandatory).
- Never allow canceled or stale-generation jump-landing events to fire after pause, exit, or area warp.
- Keep all polyglot implementations mathematically synchronized.
