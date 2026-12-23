// SPDX-License-Identifier: GPL-3.0-or-later
#[derive(Copy, Clone, Debug)]
pub struct CollarStrapSpec {
    pub stiffness_n_per_m: f64,
    pub damping_n_s_per_m: f64,
    pub rest_slack_m: f64,
    pub yield_load_n: f64,
}

#[derive(Copy, Clone, Debug)]
pub struct GraspSolution {
    pub tensile_force_n: f64,
    pub safety_factor: f64,
    pub haptic_low_freq_01: f64,
    pub haptic_high_freq_01: f64,
    pub head_y_m: f64,
    pub rider_lean_y_m: f64,
    pub grasp_engaged: bool,
    pub over_yield_warning: bool,
}

pub fn default_strap(leather_strap: bool) -> CollarStrapSpec {
    if leather_strap {
        CollarStrapSpec { stiffness_n_per_m: 640.0, damping_n_s_per_m: 26.0, rest_slack_m: 0.045, yield_load_n: 780.0 }
    } else {
        CollarStrapSpec { stiffness_n_per_m: 480.0, damping_n_s_per_m: 19.0, rest_slack_m: 0.055, yield_load_n: 620.0 }
    }
}

pub fn solve_grasp(
    strap: &CollarStrapSpec,
    hand_displacement_m: f64,
    hand_velocity_mps: f64,
    poodle_y_m: f64,
    rider_lean_y_m: f64,
    is_crafted_poodle: bool,
    grasping: bool,
) -> GraspSolution {
    if !is_crafted_poodle || !grasping {
        return GraspSolution {
            tensile_force_n: 0.0,
            safety_factor: 99.0,
            haptic_low_freq_01: 0.0,
            haptic_high_freq_01: 0.0,
            head_y_m: poodle_y_m,
            rider_lean_y_m,
            grasp_engaged: false,
            over_yield_warning: false,
        };
    }
    let stretch = (hand_displacement_m - strap.rest_slack_m).max(0.0);
    let force = if stretch > 0.0 {
        (strap.stiffness_n_per_m * stretch + strap.damping_n_s_per_m * hand_velocity_mps).max(0.0)
    } else {
        0.0
    };
    let y_load = strap.yield_load_n.max(50.0);
    let ratio = (force / y_load).min(1.5);
    GraspSolution {
        tensile_force_n: force,
        safety_factor: if force > 1e-6 { y_load / force } else { 99.0 },
        haptic_low_freq_01: (0.85 * ratio).clamp(0.0, 1.0),
        haptic_high_freq_01: (0.45 * ratio + 0.12 * hand_velocity_mps.abs().min(1.0)).clamp(0.0, 1.0),
        head_y_m: poodle_y_m,
        rider_lean_y_m,
        grasp_engaged: true,
        over_yield_warning: force > y_load,
    }
}
