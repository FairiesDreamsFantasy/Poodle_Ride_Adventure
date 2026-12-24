// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (Rust)

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SectorState {
    Unloaded,
    Queued,
    Resident,
    Pinned,
}

#[derive(Debug, Clone, Copy)]
pub struct Aabb2D {
    pub min_x: f64,
    pub min_y: f64,
    pub max_x: f64,
    pub max_y: f64,
}

impl Aabb2D {
    pub fn center(&self) -> (f64, f64) {
        (0.5 * (self.min_x + self.max_x), 0.5 * (self.min_y + self.max_y))
    }

    pub fn distance_to(&self, px: f64, py: f64) -> f64 {
        let dx = if px < self.min_x {
            self.min_x - px
        } else if px > self.max_x {
            px - self.max_x
        } else {
            0.0
        };
        let dy = if py < self.min_y {
            self.min_y - py
        } else if py > self.max_y {
            py - self.max_y
        } else {
            0.0
        };
        (dx * dx + dy * dy).sqrt()
    }
}

#[derive(Debug, Clone, Copy)]
pub struct PortalAperture {
    pub portal_id: u32,
    pub from_sector: u32,
    pub to_sector: u32,
    pub ax: f64,
    pub ay: f64,
    pub bx: f64,
    pub by: f64,
    pub is_open: bool,
}

#[derive(Debug, Clone)]
pub struct SectorRecord {
    pub sector_id: u32,
    pub level_index: u32,
    pub morton_key: u64,
    pub bounds: Aabb2D,
    pub footprint_bytes: u64,
    pub last_touch_tick: u64,
    pub priority_score: f64,
    pub state: SectorState,
    pub discovered: bool,
    pub visible_now: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct ObserverPose {
    pub x: f64,
    pub y: f64,
    pub vx: f64,
    pub vy: f64,
    pub heading_rad: f64,
    pub fov_rad: f64,
    pub max_view_dist: f64,
    pub lookahead_sec: f64,
    pub current_level: u32,
    pub tick: u64,
}

#[derive(Debug, Default, Clone)]
pub struct StreamPlan {
    pub load_ids: Vec<u32>,
    pub evict_ids: Vec<u32>,
    pub projected_bytes: u64,
    pub visible_count: u32,
    pub discovered_count: u32,
}

pub fn part1by1(n: u32) -> u64 {
    let mut x = n as u64;
    x = (x | (x << 16)) & 0x0000_FFFF_0000_FFFF;
    x = (x | (x << 8)) & 0x00FF_00FF_00FF_00FF;
    x = (x | (x << 4)) & 0x0F0F_0F0F_0F0F_0F0F;
    x = (x | (x << 2)) & 0x3333_3333_3333_3333;
    x = (x | (x << 1)) & 0x5555_5555_5555_5555;
    x
}

pub fn compact1by1(mut x: u64) -> u32 {
    x &= 0x5555_5555_5555_5555;
    x = (x | (x >> 1)) & 0x3333_3333_3333_3333;
    x = (x | (x >> 2)) & 0x0F0F_0F0F_0F0F_0F0F;
    x = (x | (x >> 4)) & 0x00FF_00FF_00FF_00FF;
    x = (x | (x >> 8)) & 0x0000_FFFF_0000_FFFF;
    x = (x | (x >> 16)) & 0x0000_0000_FFFF_FFFF;
    x as u32
}

pub fn morton_encode(gx: u32, gy: u32) -> u64 {
    part1by1(gx) | (part1by1(gy) << 1)
}

pub fn morton_decode(code: u64) -> (u32, u32) {
    (compact1by1(code), compact1by1(code >> 1))
}

pub struct SpatialPreloaderEngine {
    sectors: Vec<SectorRecord>,
    portals: Vec<PortalAperture>,
    budget_bytes: u64,
    resident_bytes: u64,
    eviction_events: u64,
}

impl SpatialPreloaderEngine {
    pub const DEFAULT_BUDGET_BYTES: u64 = 96 * 1024 * 1024;

    pub fn new(budget_bytes: u64) -> Self {
        Self {
            sectors: Vec::new(),
            portals: Vec::new(),
            budget_bytes: if budget_bytes > 0 { budget_bytes } else { Self::DEFAULT_BUDGET_BYTES },
            resident_bytes: 0,
            eviction_events: 0,
        }
    }

    pub fn register_sector(
        &mut self,
        sector_id: u32,
        level_index: u32,
        bounds: Aabb2D,
        footprint_bytes: u64,
        pin_level_zero: bool,
    ) -> bool {
        if bounds.max_x < bounds.min_x || bounds.max_y < bounds.min_y {
            return false;
        }
        if self.sectors.iter().any(|s| s.sector_id == sector_id) {
            return false;
        }
        let (cx, cy) = bounds.center();
        let gx = if cx >= -32768.0 { (cx + 32768.0) as u32 } else { 0 };
        let gy = if cy >= -32768.0 { (cy + 32768.0) as u32 } else { 0 };
        let pinned = pin_level_zero && level_index == 0;
        if pinned {
            self.resident_bytes += footprint_bytes;
        }
        self.sectors.push(SectorRecord {
            sector_id,
            level_index,
            morton_key: morton_encode(gx, gy),
            bounds,
            footprint_bytes,
            last_touch_tick: 0,
            priority_score: 0.0,
            state: if pinned { SectorState::Pinned } else { SectorState::Unloaded },
            discovered: false,
            visible_now: false,
        });
        true
    }

    pub fn register_portal(&mut self, portal: PortalAperture) {
        self.portals.push(portal);
    }

    pub fn is_in_frustum(&self, box2d: &Aabb2D, obs: &ObserverPose) -> bool {
        let dist = box2d.distance_to(obs.x, obs.y);
        if dist <= 1e-6 {
            return true;
        }
        if dist > obs.max_view_dist {
            return false;
        }
        let fx = obs.heading_rad.cos();
        let fy = obs.heading_rad.sin();
        let cos_limit = (0.5 * obs.fov_rad).cos();
        let corners = [
            (box2d.min_x, box2d.min_y),
            (box2d.max_x, box2d.min_y),
            (box2d.max_x, box2d.max_y),
            (box2d.min_x, box2d.max_y),
        ];
        for (x, y) in corners {
            let vx = x - obs.x;
            let vy = y - obs.y;
            let len = (vx * vx + vy * vy).sqrt();
            if len <= 1e-6 {
                return true;
            }
            if ((vx * fx + vy * fy) / len) >= cos_limit && len <= obs.max_view_dist * 1.25 {
                return true;
            }
        }
        let (cx0, cy0) = box2d.center();
        let cx = cx0 - obs.x;
        let cy = cy0 - obs.y;
        let clen = (cx * cx + cy * cy).sqrt();
        clen > 1e-6 && ((cx * fx + cy * fy) / clen) >= cos_limit
    }

    pub fn is_portal_visible(&self, p: &PortalAperture, obs: &ObserverPose) -> bool {
        if !p.is_open {
            return false;
        }
        let dx = 0.5 * (p.ax + p.bx) - obs.x;
        let dy = 0.5 * (p.ay + p.by) - obs.y;
        let dist = (dx * dx + dy * dy).sqrt();
        if dist > obs.max_view_dist {
            return false;
        }
        if dist <= 4.0 {
            return true;
        }
        ((dx * obs.heading_rad.cos() + dy * obs.heading_rad.sin()) / dist) >= (0.55 * obs.fov_rad).cos()
    }

    pub fn score_sector(&self, sec: &SectorRecord, obs: &ObserverPose, portal_reachable: bool) -> f64 {
        if sec.level_index != obs.current_level {
            return if sec.state == SectorState::Pinned { 10.0 } else { 0.01 };
        }
        let d_now = sec.bounds.distance_to(obs.x, obs.y);
        let d_fut = sec.bounds.distance_to(obs.x + obs.vx * obs.lookahead_sec, obs.y + obs.vy * obs.lookahead_sec);
        let scale = obs.max_view_dist.max(10.0);
        let prox = (-d_now / (0.45 * scale)).exp();
        let pred = (-d_fut / (0.35 * scale)).exp();
        let (cx0, cy0) = sec.bounds.center();
        let cx = cx0 - obs.x;
        let cy = cy0 - obs.y;
        let clen = (cx * cx + cy * cy).sqrt();
        let heading = if clen > 1e-6 {
            0.5 + 0.5 * ((cx * obs.heading_rad.cos() + cy * obs.heading_rad.sin()) / clen)
        } else {
            0.5
        };
        let p_bonus = if portal_reachable { 1.35 } else { 1.0 };
        let pin_bonus = if sec.state == SectorState::Pinned { 2.0 } else { 1.0 };
        (0.45 * prox + 0.40 * pred + 0.15 * heading) * p_bonus * pin_bonus * 100.0
    }

    pub fn step(&mut self, obs: &ObserverPose, max_loads_per_tick: usize) -> StreamPlan {
        let mut plan = StreamPlan::default();
        let mut candidates: Vec<usize> = Vec::new();
        let portals_snapshot = self.portals.clone();

        for i in 0..self.sectors.len() {
            let sid = self.sectors[i].sector_id;
            let portal_ok = portals_snapshot
                .iter()
                .any(|p| (p.to_sector == sid || p.from_sector == sid) && self.is_portal_visible(p, obs));
            let in_frust = self.is_in_frustum(&self.sectors[i].bounds, obs);
            let score = self.score_sector(&self.sectors[i], obs, portal_ok);

            let sec = &mut self.sectors[i];
            let vis = sec.level_index == obs.current_level && (in_frust || portal_ok);
            sec.visible_now = vis;
            if vis {
                plan.visible_count += 1;
                sec.last_touch_tick = obs.tick;
                if sec.bounds.distance_to(obs.x, obs.y) <= 24.0 {
                    sec.discovered = true;
                }
            }
            if sec.discovered {
                plan.discovered_count += 1;
            }
            sec.priority_score = score;
            if sec.state == SectorState::Unloaded && score >= 38.0 {
                candidates.push(i);
            }
        }

        candidates.sort_by(|&a, &b| {
            self.sectors[b]
                .priority_score
                .partial_cmp(&self.sectors[a].priority_score)
                .unwrap_or(std::cmp::Ordering::Equal)
        });

        let cap = if max_loads_per_tick > 0 { max_loads_per_tick } else { 2 };
        for idx in candidates {
            if plan.load_ids.len() >= cap {
                break;
            }
            let needed = self.sectors[idx].footprint_bytes;
            while self.resident_bytes + needed > self.budget_bytes {
                let mut victim: Option<usize> = None;
                for (k, cand) in self.sectors.iter().enumerate() {
                    if cand.state != SectorState::Resident || cand.visible_now {
                        continue;
                    }
                    let replace = match victim {
                        None => true,
                        Some(v) => {
                            let prev = &self.sectors[v];
                            cand.last_touch_tick < prev.last_touch_tick
                                || (cand.last_touch_tick == prev.last_touch_tick
                                    && cand.priority_score < prev.priority_score)
                        }
                    };
                    if replace {
                        victim = Some(k);
                    }
                }
                match victim {
                    Some(v_idx) => {
                        self.sectors[v_idx].state = SectorState::Unloaded;
                        self.resident_bytes = self.resident_bytes.saturating_sub(self.sectors[v_idx].footprint_bytes);
                        self.eviction_events += 1;
                        plan.evict_ids.push(self.sectors[v_idx].sector_id);
                    }
                    None => break,
                }
            }
            if self.resident_bytes + needed <= self.budget_bytes {
                self.sectors[idx].state = SectorState::Resident;
                self.sectors[idx].last_touch_tick = obs.tick;
                self.resident_bytes += needed;
                plan.load_ids.push(self.sectors[idx].sector_id);
            }
        }

        plan.projected_bytes = self.resident_bytes;
        plan
    }

    pub fn resident_bytes(&self) -> u64 {
        self.resident_bytes
    }

    pub fn eviction_events(&self) -> u64 {
        self.eviction_events
    }
}
