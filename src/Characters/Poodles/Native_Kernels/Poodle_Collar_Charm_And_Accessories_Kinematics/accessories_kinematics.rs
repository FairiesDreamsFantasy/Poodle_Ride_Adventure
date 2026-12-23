// SPDX-License-Identifier: GPL-3.0-or-later

pub const GRAVITY_MPS2: f64 = 9.80665;
pub const DIAMOND_ASPECT: f64 = 1.6250;
pub const MAX_CLASP_LOAD_N: f64 = 280.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CharmGeometry {
    RoundTag = 0,
    HorizontalDiamond = 1,
    HeartMedallion = 2,
    MarigoldCrest = 3,
}

#[derive(Debug, Clone, Copy)]
pub struct CollarCharmSolver {
    pub geom: CharmGeometry,
    pub pivot_length_m: f64,
    pub mass_kg: f64,
    pub drag_coeff: f64,
    pub angle_rad: f64,
    pub omega_rad_s: f64,
    pub clasp_tension_n: f64,
}

impl CollarCharmSolver {
    pub fn new(geom: CharmGeometry, pivot_length_m: f64, mass_kg: f64) -> Self {
        let drag_coeff = if geom == CharmGeometry::HorizontalDiamond { 1.12 } else { 1.05 };
        Self {
            geom,
            pivot_length_m: pivot_length_m.clamp(0.02, 0.25),
            mass_kg: mass_kg.clamp(0.005, 0.50),
            drag_coeff,
            angle_rad: 0.0,
            omega_rad_s: 0.0,
            clasp_tension_n: mass_kg * GRAVITY_MPS2,
        }
    }

    fn alpha(&self, th: f64, om: f64, ax: f64, ay: f64, wind: f64) -> f64 {
        let g_eff = (GRAVITY_MPS2 + ay).max(1.0);
        let rel_v = self.pivot_length_m * om - wind * th.cos();
        let aero = (0.5 * 1.225 * self.drag_coeff * 0.00038 * rel_v * rel_v.abs())
            / (self.mass_kg * self.pivot_length_m);
        -(g_eff / self.pivot_length_m) * th.sin() - (ax / self.pivot_length_m) * th.cos() - aero - 4.2 * om
    }

    pub fn step_rk4(&mut self, dt_sec: f64, ax: f64, ay: f64, wind: f64, grip_n: f64) -> f64 {
        let dt = dt_sec.clamp(1e-6, 0.05);
        let (th, om) = (self.angle_rad, self.omega_rad_s);
        let k1t = om;
        let k1o = self.alpha(th, om, ax, ay, wind);
        let k2t = om + 0.5 * dt * k1o;
        let k2o = self.alpha(th + 0.5 * dt * k1t, k2t, ax, ay, wind);
        let k3t = om + 0.5 * dt * k2o;
        let k3o = self.alpha(th + 0.5 * dt * k2t, k3t, ax, ay, wind);
        let k4t = om + dt * k3o;
        let k4o = self.alpha(th + dt * k3t, k4t, ax, ay, wind);

        self.angle_rad = (th + (dt / 6.0) * (k1t + 2.0 * k2t + 2.0 * k3t + k4t)).clamp(-1.35, 1.35);
        self.omega_rad_s = om + (dt / 6.0) * (k1o + 2.0 * k2o + 2.0 * k3o + k4o);
        let vsq = (self.pivot_length_m * self.omega_rad_s).powi(2);
        self.clasp_tension_n = (self.mass_kg * (GRAVITY_MPS2 * self.angle_rad.cos() + vsq / self.pivot_length_m)).max(0.0)
            + grip_n.max(0.0);
        self.angle_rad
    }
}
