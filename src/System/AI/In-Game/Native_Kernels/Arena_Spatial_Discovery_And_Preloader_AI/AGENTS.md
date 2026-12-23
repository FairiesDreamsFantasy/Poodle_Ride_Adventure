# Arena Spatial Discovery & Predictive Preloader AI — Directory Protections

<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

## Scope & Scientific Purpose
This directory (`src/System/AI/In-Game/Native_Kernels/Arena_Spatial_Discovery_And_Preloader_AI/`) houses the multi-language native kernels (`pra_ai_stream_*`) for:
1. **2.5D Frustum & Portal Visibility Graph Traversal**: Signed half-space frustum culling with portal aperture clipping across indoor manor rooms, foyers, archways, and outdoor arenas.
2. **Velocity-Extrapolated Sector Streaming Scheduler**: Exponential-decay directional lookahead scoring that prioritizes sectors along the player's velocity vector and heading cone.
3. **iPadOS Jetsam-Safe LRU Memory Budget Governor**: Strict byte-capped eviction engine preventing WebKit memory spikes while preserving pinned Level 0 Rasta-Manor and active room chunks.
4. **Multi-Level Spatial Discovery Index**: O(1) Morton Z-order Morton-code spatial hashing for visited/discovered sector bookkeeping without heap fragmentation.

## 2000% Ultra-Broad Protection Rules
- **No Stubbing or Simplification**: All 11 polyglot implementations (`.h`, `.c`, `.hpp`, `.cpp`, `.cs`, `.wat`, `.rs`, `.py`, `.go`, `.java`, `.swift`) are protected scientific crafts.
- **Level 0 Preservation**: Level 0 (Rasta-Manor) sectors MUST be flagged as pinned/protected when active and never evicted mid-frame.
- **Unique Symbol Namespace**: All C11 exported symbols MUST retain the `pra_ai_stream_*` prefix for collision-free static linkage across Batch 3 kernels.
