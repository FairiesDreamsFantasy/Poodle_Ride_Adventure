// SPDX-License-Identifier: GPL-3.0-or-later
//! physics_constraints_springs.rs — Rust critical springs, RK4, Verlet chain, Head Stability

#[derive(Debug, Clone, Copy)]
pub struct Spring1D {
    pub position: f64,
    pub velocity: f64,
    pub target: f64,
    pub omega_rad_s: f64,
    pub damping_ratio: f64,
}

impl Spring1D {
    pub fn step_critical_exact(&mut self, dt: f64) {
        let w = self.omega_rad_s.max(1e-6);
        let x0 = self.position - self.target;
        let v0 = self.velocity;
        let e = (-w * dt).exp();
        let c2 = v0 + w * x0;
        let xt = (x0 + c2 * dt) * e;
        let vt = (c2 - w * (x0 + c2 * dt)) * e;
        self.position = self.target + xt;
        self.velocity = vt;
    }

    pub fn step_rk4(&mut self, dt: f64) {
        let w = self.omega_rad_s.max(1e-6);
        let z = self.damping_ratio.max(0.0);
        let acc = |x: f64, v: f64| -2.0 * z * w * v - w * w * x;
        let x = self.position - self.target;
        let v = self.velocity;

        let k1x = v;
        let k1v = acc(x, v);
        let k2x = v + 0.5 * dt * k1v;
        let k2v = acc(x + 0.5 * dt * k1x, k2x);
        let k3x = v + 0.5 * dt * k2v;
        let k3v = acc(x + 0.5 * dt * k2x, k3x);
        let k4x = v + dt * k3v;
        let k4v = acc(x + dt * k3x, k4x);

        self.position = self.target + x + (dt / 6.0) * (k1x + 2.0 * k2x + 2.0 * k3x + k4x);
        self.velocity = v + (dt / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v);
    }

    pub fn energy(&self, mass: f64) -> f64 {
        let dx = self.position - self.target;
        0.5 * mass * self.velocity * self.velocity + 0.5 * mass * self.omega_rad_s * self.omega_rad_s * dx * dx
    }
}

pub struct RiderPoodleCoupler {
    pub lean: Spring1D,
    pub collar: Spring1D,
    pub poodle_head_y_offset: f64,
}

impl RiderPoodleCoupler {
    pub fn new() -> Self {
        Self {
            lean: Spring1D { position: 0.0, velocity: 0.0, target: 0.0, omega_rad_s: 14.0, damping_ratio: 1.0 },
            collar: Spring1D { position: 0.0, velocity: 0.0, target: 0.0, omega_rad_s: 18.0, damping_ratio: 1.0 },
            poodle_head_y_offset: 0.0,
        }
    }

    pub fn step(&mut self, poodle_rhythm_y: f64, target_rider_lean_y: f64, collar_grasped: bool, dt: f64) {
        self.lean.target = target_rider_lean_y;
        self.lean.step_critical_exact(dt);
        self.collar.target = if collar_grasped { 1.0 } else { 0.0 };
        self.collar.step_critical_exact(dt);
        self.poodle_head_y_offset = poodle_rhythm_y;
    }
}
