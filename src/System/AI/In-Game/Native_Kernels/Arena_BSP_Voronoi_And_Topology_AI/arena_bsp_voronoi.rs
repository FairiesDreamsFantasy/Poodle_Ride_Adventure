// SPDX-License-Identifier: GPL-3.0-or-later

pub const MAX_ROOMS: usize = 32;
pub const MAX_SEEDS: usize = 24;
pub const MIN_PATH_WIDTH_FT: f64 = 12.0;
pub const MIN_ARCH_CLEARANCE_FT: f64 = 14.0;

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum TopologyMode {
    Path = 0,
    Exploratory = 1,
    DualHybrid = 2,
    TunnelPath = 3,
    BridgeConnector = 4,
    TerracedSanctuary = 5,
}

#[derive(Copy, Clone, Debug)]
pub struct Rect2D {
    pub x: f64,
    pub y: f64,
    pub w: f64,
    pub h: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct Point2D {
    pub x: f64,
    pub y: f64,
}

#[derive(Clone, Debug)]
pub struct BspPlan {
    pub rooms: Vec<Rect2D>,
    pub total_room_area_ft2: f64,
    pub coverage_ratio: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct TopologyAudit {
    pub valid: bool,
    pub path_width_ok: bool,
    pub bridge_span_ok: bool,
    pub arch_clearance_ok: bool,
    pub bridge_length_ft: f64,
}

pub fn xorshift64(state: &mut u64) -> u64 {
    let mut x = if *state != 0 { *state } else { 0x2545_F491_4F6C_DD1D };
    x ^= x >> 12;
    x ^= x << 25;
    x ^= x >> 27;
    *state = x;
    x.wrapping_mul(2685821657736338717)
}

fn rand_unit(rng: &mut u64) -> f64 {
    (xorshift64(rng) >> 11) as f64 / 9007199254740992.0
}

fn split_recursive(rect: Rect2D, min_room: f64, depth: u32, rng: &mut u64, rooms: &mut Vec<Rect2D>) {
    if rooms.len() >= MAX_ROOMS {
        return;
    }
    let can_x = rect.w >= min_room * 2.2;
    let can_y = rect.h >= min_room * 2.2;
    if depth == 0 || (!can_x && !can_y) || rooms.len() + 1 >= MAX_ROOMS {
        let pad = min_room * 0.08;
        let rw = rect.w - pad * 2.0;
        let rh = rect.h - pad * 2.0;
        if rw > 2.0 && rh > 2.0 {
            rooms.push(Rect2D { x: rect.x + pad, y: rect.y + pad, w: rw, h: rh });
        }
        return;
    }
    let split_v = if can_x && can_y {
        if rect.w > rect.h * 1.15 {
            true
        } else if rect.h > rect.w * 1.15 {
            false
        } else {
            rand_unit(rng) < 0.5
        }
    } else {
        can_x
    };
    let frac = 0.35 + rand_unit(rng) * 0.30;
    if split_v {
        let cut = (rect.w * frac).clamp(min_room, rect.w - min_room);
        split_recursive(Rect2D { x: rect.x, y: rect.y, w: cut, h: rect.h }, min_room, depth - 1, rng, rooms);
        split_recursive(Rect2D { x: rect.x + cut, y: rect.y, w: rect.w - cut, h: rect.h }, min_room, depth - 1, rng, rooms);
    } else {
        let cut = (rect.h * frac).clamp(min_room, rect.h - min_room);
        split_recursive(Rect2D { x: rect.x, y: rect.y, w: rect.w, h: cut }, min_room, depth - 1, rng, rooms);
        split_recursive(Rect2D { x: rect.x, y: rect.y + cut, w: rect.w, h: rect.h - cut }, min_room, depth - 1, rng, rooms);
    }
}

pub fn generate_bsp(arena_w: f64, arena_h: f64, min_room: f64, max_depth: u32, seed: u64) -> BspPlan {
    if !arena_w.is_finite() || !arena_h.is_finite() || arena_w <= 0.0 || arena_h <= 0.0 {
        return BspPlan { rooms: Vec::new(), total_room_area_ft2: 0.0, coverage_ratio: 0.0 };
    }
    let mr = if min_room.is_finite() && min_room >= 8.0 { min_room } else { 24.0 };
    let mut rng = if seed != 0 { seed } else { 0x517C_C1B7_2722_0A95 };
    let mut rooms = Vec::with_capacity(MAX_ROOMS);
    split_recursive(Rect2D { x: 0.0, y: 0.0, w: arena_w, h: arena_h }, mr, max_depth.min(5), &mut rng, &mut rooms);
    let total: f64 = rooms.iter().map(|r| r.w * r.h).sum();
    BspPlan {
        rooms,
        total_room_area_ft2: total,
        coverage_ratio: total / (arena_w * arena_h),
    }
}

pub fn lloyd_voronoi(seeds: &mut [Point2D], arena_w: f64, arena_h: f64, grid_res: u32, iterations: u32) -> u32 {
    if seeds.is_empty() || seeds.len() > MAX_SEEDS || arena_w <= 0.0 || arena_h <= 0.0 {
        return 0;
    }
    let res = grid_res.clamp(8, 48);
    let iters = iterations.min(16);
    let mut sx = [0.0f64; MAX_SEEDS];
    let mut sy = [0.0f64; MAX_SEEDS];
    let mut cnt = [0u32; MAX_SEEDS];

    for _ in 0..iters {
        sx.fill(0.0);
        sy.fill(0.0);
        cnt.fill(0);
        for gy in 0..res {
            let py = (gy as f64 + 0.5) * arena_h / res as f64;
            for gx in 0..res {
                let px = (gx as f64 + 0.5) * arena_w / res as f64;
                let mut best = 0usize;
                let mut best_d2 = f64::MAX;
                for (s, seed) in seeds.iter().enumerate() {
                    let dx = px - seed.x;
                    let dy = py - seed.y;
                    let d2 = dx * dx + dy * dy;
                    if d2 < best_d2 {
                        best_d2 = d2;
                        best = s;
                    }
                }
                sx[best] += px;
                sy[best] += py;
                cnt[best] += 1;
            }
        }
        for (s, seed) in seeds.iter_mut().enumerate() {
            if cnt[s] > 0 {
                seed.x = sx[s] / cnt[s] as f64;
                seed.y = sy[s] / cnt[s] as f64;
            }
        }
    }
    iters
}

pub fn audit_topology(
    mode: TopologyMode,
    corridor_width_ft: f64,
    ceiling_height_ft: f64,
    river_y0: f64,
    river_y1: f64,
    bridge_y0: f64,
    bridge_y1: f64,
) -> TopologyAudit {
    let path_ok = corridor_width_ft.is_finite() && corridor_width_ft >= MIN_PATH_WIDTH_FT;
    let arch_ok = mode != TopologyMode::TunnelPath
        || (ceiling_height_ft.is_finite() && ceiling_height_ft >= MIN_ARCH_CLEARANCE_FT);
    let (bridge_ok, bridge_len) = if matches!(mode, TopologyMode::BridgeConnector | TopologyMode::DualHybrid) {
        if river_y0.is_finite() && river_y1.is_finite() && river_y1 > river_y0 && bridge_y0.is_finite() && bridge_y1.is_finite() {
            let len = bridge_y1 - bridge_y0;
            (bridge_y0 <= river_y0 && bridge_y1 >= river_y1 && len > 0.0, len)
        } else {
            (false, 0.0)
        }
    } else {
        (true, 0.0)
    };
    TopologyAudit {
        valid: path_ok && arch_ok && bridge_ok,
        path_width_ok: path_ok,
        bridge_span_ok: bridge_ok,
        arch_clearance_ok: arch_ok,
        bridge_length_ft: bridge_len,
    }
}

pub fn inspiration_country_allowed(country_name: &str) -> bool {
    let lower = country_name.trim().to_ascii_lowercase();
    if lower.is_empty() {
        return false;
    }
    const BLOCKED: [&str; 6] = [
        "iran", "russia", "russian federation", "north korea", "dprk", "saudi arabia",
    ];
    !BLOCKED.iter().any(|b| lower.contains(b))
}
