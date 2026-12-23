// SPDX-License-Identifier: GPL-3.0-or-later
//! deterministic_ecs_events.rs — Rust generational ECS world & ring-buffer event bus

pub const MAX_ENTITIES: usize = 256;
pub const COMP_TRANSFORM: u64 = 1 << 0;
pub const COMP_VELOCITY: u64 = 1 << 1;
pub const COMP_POODLE: u64 = 1 << 2;
pub const COMP_RIDER: u64 = 1 << 3;
pub const COMP_HEAD_STABLE: u64 = 1 << 8;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EntityHandle {
    pub index: u16,
    pub generation: u16,
}

#[derive(Debug, Clone, Copy, Default)]
pub struct TransformComp {
    pub local_x: f64,
    pub local_y: f64,
    pub local_z: f64,
    pub local_yaw: f64,
    pub world_x: f64,
    pub world_y: f64,
    pub world_z: f64,
    pub world_yaw: f64,
    pub parent: Option<EntityHandle>,
    pub dirty: bool,
}

#[derive(Debug, Clone, Copy, Default)]
pub struct VelocityComp {
    pub vx: f64,
    pub vy: f64,
    pub vz: f64,
    pub yaw_rate: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct EngineEvent {
    pub sequence_id: u32,
    pub event_type: u16,
    pub priority: u16,
    pub source: Option<EntityHandle>,
    pub target: Option<EntityHandle>,
    pub timestamp_sec: f64,
    pub payload_a: f64,
    pub payload_b: f64,
}

pub struct EcsWorld {
    generations: [u16; MAX_ENTITIES],
    alive: [bool; MAX_ENTITIES],
    masks: [u64; MAX_ENTITIES],
    transforms: [TransformComp; MAX_ENTITIES],
    velocities: [VelocityComp; MAX_ENTITIES],
    free_list: Vec<u16>,
}

impl EcsWorld {
    pub fn new() -> Self {
        let mut free_list = Vec::with_capacity(MAX_ENTITIES);
        for i in (0..MAX_ENTITIES as u16).rev() {
            free_list.push(i);
        }
        Self {
            generations: [1; MAX_ENTITIES],
            alive: [false; MAX_ENTITIES],
            masks: [0; MAX_ENTITIES],
            transforms: [TransformComp::default(); MAX_ENTITIES],
            velocities: [VelocityComp::default(); MAX_ENTITIES],
            free_list,
        }
    }

    pub fn is_alive(&self, h: EntityHandle) -> bool {
        let idx = h.index as usize;
        idx < MAX_ENTITIES && self.alive[idx] && self.generations[idx] == h.generation
    }

    pub fn spawn(&mut self, initial_mask: u64) -> Option<EntityHandle> {
        let idx = self.free_list.pop()?;
        let u = idx as usize;
        self.alive[u] = true;
        self.masks[u] = initial_mask;
        self.transforms[u] = TransformComp { dirty: true, ..TransformComp::default() };
        self.velocities[u] = VelocityComp::default();
        Some(EntityHandle { index: idx, generation: self.generations[u] })
    }

    pub fn destroy(&mut self, h: EntityHandle) -> bool {
        if !self.is_alive(h) {
            return false;
        }
        let u = h.index as usize;
        self.alive[u] = false;
        self.masks[u] = 0;
        self.generations[u] = self.generations[u].wrapping_add(1).max(1);
        self.free_list.push(h.index);
        for i in 0..MAX_ENTITIES {
            if self.alive[i] && self.transforms[i].parent == Some(h) {
                self.transforms[i].parent = None;
                self.transforms[i].dirty = true;
            }
        }
        true
    }

    pub fn set_local_transform(&mut self, h: EntityHandle, x: f64, y: f64, z: f64, yaw: f64) -> bool {
        if !self.is_alive(h) { return false; }
        let t = &mut self.transforms[h.index as usize];
        t.local_x = x;
        t.local_y = y;
        t.local_z = z;
        t.local_yaw = yaw;
        t.dirty = true;
        true
    }

    pub fn set_parent(&mut self, child: EntityHandle, parent: Option<EntityHandle>) -> bool {
        if !self.is_alive(child) { return false; }
        if let Some(p) = parent {
            if p == child || !self.is_alive(p) { return false; }
            let mut cur = Some(p);
            for _ in 0..MAX_ENTITIES {
                if let Some(c) = cur {
                    if c == child { return false; }
                    cur = if self.is_alive(c) { self.transforms[c.index as usize].parent } else { None };
                } else {
                    break;
                }
            }
        }
        let t = &mut self.transforms[child.index as usize];
        t.parent = parent;
        t.dirty = true;
        true
    }

    pub fn propagate_transforms(&mut self) {
        let mut resolved = [false; MAX_ENTITIES];
        for i in 0..MAX_ENTITIES {
            if self.alive[i] && (self.masks[i] & COMP_TRANSFORM) != 0 {
                self.resolve(i, &mut resolved, 0);
            }
        }
    }

    fn resolve(&mut self, idx: usize, resolved: &mut [bool; MAX_ENTITIES], depth: usize) {
        if resolved[idx] || depth > 16 { return; }
        let parent = self.transforms[idx].parent;
        match parent {
            Some(p) if self.is_alive(p) => {
                let pidx = p.index as usize;
                self.resolve(pidx, resolved, depth + 1);
                let pt = self.transforms[pidx];
                let t = &mut self.transforms[idx];
                let (c, s) = (pt.world_yaw.cos(), pt.world_yaw.sin());
                t.world_x = pt.world_x + t.local_x * c - t.local_y * s;
                t.world_y = pt.world_y + t.local_x * s + t.local_y * c;
                t.world_z = pt.world_z + t.local_z;
                t.world_yaw = pt.world_yaw + t.local_yaw;
                t.dirty = false;
            }
            _ => {
                let t = &mut self.transforms[idx];
                t.world_x = t.local_x;
                t.world_y = t.local_y;
                t.world_z = t.local_z;
                t.world_yaw = t.local_yaw;
                t.dirty = false;
            }
        }
        resolved[idx] = true;
    }

    pub fn query(&self, required: u64, excluded: u64) -> Vec<EntityHandle> {
        let mut out = Vec::new();
        for i in 0..MAX_ENTITIES {
            if self.alive[i] && (self.masks[i] & required) == required && (self.masks[i] & excluded) == 0 {
                out.push(EntityHandle { index: i as u16, generation: self.generations[i] });
            }
        }
        out
    }
}
