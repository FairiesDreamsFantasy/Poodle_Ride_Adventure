# Navigation_And_Pathfinding Native Kernels — Protection Notice

## 2000% Ultra-Broad Protection & Craftsmanship Directive
This directory is part of `src/System/Engine/Native_Kernels/` for **Poodle Ride Adventure** and is protected under 2000% Ultra-Broad Protections.

### Scientific Scope
- **Weighted A\* 2D Grid Pathfinder**: Deterministic 8-directional grid search using octile distance heuristics ($D(\Delta x + \Delta y) + (D_2 - 2D)\min(\Delta x, \Delta y)$) with strict corner-cutting prevention and an embedded binary min-heap priority queue (zero dynamic heap allocation in C11).
- **Bresenham Supercover Line-of-Sight & String Pulling**: Deterministic integer grid ray-marching for unobstructed visibility queries and post-search path smoothing (theta-style waypoint pruning).
- **Craig Reynolds Steering Behaviors**: Seek, Arrive (exponential/linear deceleration envelope), Flee, Wander, and Whisker Obstacle Avoidance for allied poodles and Rasta-Manor NPCs.
- **Tea Room & Corridor Compliance**: Preserves safe doorway clearance (30–40 ft East/South Tea Room thresholds, Y=200 corridor) when sampling grid walkability masks.

### Protection Rules
- Do NOT stub, delete, simplify, or inject pseudoscientific approximations into any `.h`, `.c`, `.hpp`, `.cpp`, `.cs`, `.wat`, `.rs`, `.py`, or `.go` file in this directory.
- All files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
