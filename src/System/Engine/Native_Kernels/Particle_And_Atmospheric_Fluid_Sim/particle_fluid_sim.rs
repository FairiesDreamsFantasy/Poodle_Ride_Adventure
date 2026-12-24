// SPDX-License-Identifier: GPL-3.0-or-later
//! particle_fluid_sim.rs — Rust fixed-pool atmospheric particle integrator

use std::f64::consts::PI;

const GRAVITY_FPS2: f64 = 32.174;

#[derive(Debug, Clone, Copy, Default)]
pub struct Particle {
    pub x: f64, pub y: f64, pub z: f64,
    pub vx: f64, pub vy: f64, pub vz: f64,
    pub age: f64, pub life: f64,
    pub drag: f64, pub buoyancy: f64,
    pub alpha: f64,
    pub active: bool,
}

pub struct AtmosphericParticlePool {
    pool: Vec<Particle>,
    cursor: usize,
    pub sim_time: f64,
    pub active_count: usize,
    pub base_wind: (f64, f64),
    pub gust_amp: f64,
    pub gust_freq_hz: f64,
}

impl AtmosphericParticlePool {
    pub fn new(cap: usize) -> Self {
        Self {
            pool: vec![Particle::default(); cap.clamp(16, 256)],
            cursor: 0,
            sim_time: 0.0,
            active_count: 0,
            base_wind: (0.0, 0.0),
            gust_amp: 0.0,
            gust_freq_hz: 0.25,
        }
    }

    pub fn spawn(&mut self, x: f64, y: f64, z: f64, vx: f64, vy: f64, vz: f64, life: f64, drag: f64, buoyancy: f64) {
        if life <= 1e-6 { return; }
        let n = self.pool.len();
        let mut slot = self.cursor;
        for i in 0..n {
            let p = (self.cursor + i) % n;
            if !self.pool[p].active { slot = p; break; }
        }
        self.pool[slot] = Particle { x, y, z, vx, vy, vz, age: 0.0, life, drag, buoyancy, alpha: 1.0, active: true };
        self.cursor = (slot + 1) % n;
    }

    pub fn step(&mut self, dt: f64) {
        self.sim_time += dt;
        let mut alive = 0usize;
        for p in &mut self.pool {
            if !p.active { continue; }
            p.age += dt;
            if p.age >= p.life { p.active = false; p.alpha = 0.0; continue; }
            let gust = self.gust_amp * (2.0 * PI * self.gust_freq_hz * self.sim_time + 0.04 * p.x).sin();
            let (wx, wy) = (self.base_wind.0 + gust, self.base_wind.1 + 0.35 * gust);
            p.vx += (-p.drag * (p.vx - wx)) * dt;
            p.vy += (-p.drag * (p.vy - wy)) * dt;
            p.vz += (-p.drag * p.vz + (p.buoyancy - GRAVITY_FPS2)) * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            if p.z < 0.0 { p.z = 0.0; if p.vz < 0.0 { p.vz *= -0.25; } }
            let t = p.age / p.life;
            p.alpha = if t < 0.15 { t / 0.15 } else { 1.0 - (t - 0.15) / 0.85 }.clamp(0.0, 1.0);
            alive += 1;
        }
        self.active_count = alive;
    }
}
