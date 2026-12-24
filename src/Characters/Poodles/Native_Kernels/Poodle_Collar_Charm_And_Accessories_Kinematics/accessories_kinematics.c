/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "accessories_kinematics.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp_range(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

static double pendulum_accel(
    const PraPdlCharmState *st,
    double theta,
    double omega,
    double ax,
    double ay,
    double wind_mps
) {
    double L = (st->pivot_length_m > 0.015) ? st->pivot_length_m : 0.045;
    double g_eff = fmax(1.0, PRA_PDL_ACC_GRAVITY_MPS2 + ay);
    double grav_term = -(g_eff / L) * sin(theta);
    double horiz_term = -(ax / L) * cos(theta);
    double rel_v = L * omega - wind_mps * cos(theta);
    double aero_drag = (0.5 * PRA_PDL_ACC_AIR_DENSITY_KG_M3 * st->drag_coeff * st->cross_area_m2
                        * rel_v * fabs(rel_v)) / (st->charm_mass_kg * L);
    double pivot_viscous = 4.2 * omega;
    return grav_term + horiz_term - aero_drag - pivot_viscous;
}

PraPdlAccQuaternion pra_pdl_acc_quat_normalize(PraPdlAccQuaternion q) {
    double norm2 = q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z;
    if (norm2 <= 1e-18) {
        PraPdlAccQuaternion ident = {1.0, 0.0, 0.0, 0.0};
        return ident;
    }
    double inv = 1.0 / sqrt(norm2);
    PraPdlAccQuaternion out = {q.w * inv, q.x * inv, q.y * inv, q.z * inv};
    return out;
}

PraPdlAccQuaternion pra_pdl_acc_quat_from_euler(double roll_rad, double pitch_rad, double yaw_rad) {
    double cr = cos(roll_rad * 0.5), sr = sin(roll_rad * 0.5);
    double cp = cos(pitch_rad * 0.5), sp = sin(pitch_rad * 0.5);
    double cy = cos(yaw_rad * 0.5), sy = sin(yaw_rad * 0.5);
    PraPdlAccQuaternion q = {
        cr * cp * cy + sr * sp * sy,
        sr * cp * cy - cr * sp * sy,
        cr * sp * cy + sr * cp * sy,
        cr * cp * sy - sr * sp * cy
    };
    return pra_pdl_acc_quat_normalize(q);
}

void pra_pdl_acc_init(
    PraPdlCharmState *st,
    PraPdlCharmGeometry geometry,
    double pivot_length_m,
    double charm_mass_kg
) {
    if (!st) return;
    st->geometry = geometry;
    st->pivot_length_m = clamp_range(pivot_length_m, 0.02, 0.25);
    st->charm_mass_kg = clamp_range(charm_mass_kg, 0.005, 0.50);
    st->drag_coeff = (geometry == PRA_PDL_CHARM_HORIZONTAL_DIAMOND) ? 1.12 : 1.05;
    st->cross_area_m2 = 0.00038;
    st->angle_rad = 0.0;
    st->angular_vel_rad_s = 0.0;
    st->roll_twist_rad = 0.0;
    st->clasp_tension_n = st->charm_mass_kg * PRA_PDL_ACC_GRAVITY_MPS2;
    st->ribbon_flutter_amp = 0.0;
    st->kinetic_energy_j = 0.0;
    st->potential_energy_j = 0.0;
    st->diamond_aspect_ratio = (geometry == PRA_PDL_CHARM_HORIZONTAL_DIAMOND) ? PRA_PDL_ACC_DIAMOND_ASPECT : 1.0;
    st->horizontal_diamond_locked = (geometry == PRA_PDL_CHARM_HORIZONTAL_DIAMOND);
    st->orientation = pra_pdl_acc_quat_from_euler(0.0, 0.0, 0.0);
}

double pra_pdl_acc_rk4_step(
    PraPdlCharmState *st,
    double dt_sec,
    double neck_accel_x_mps2,
    double neck_accel_y_mps2,
    double headwind_mps,
    double rider_grip_force_n
) {
    if (!st || dt_sec <= 0.0) return 0.0;
    double dt = clamp_range(dt_sec, 1e-6, 0.05);
    double th = st->angle_rad;
    double om = st->angular_vel_rad_s;

    double k1_th = om;
    double k1_om = pendulum_accel(st, th, om, neck_accel_x_mps2, neck_accel_y_mps2, headwind_mps);

    double k2_th = om + 0.5 * dt * k1_om;
    double k2_om = pendulum_accel(st, th + 0.5 * dt * k1_th, k2_th, neck_accel_x_mps2, neck_accel_y_mps2, headwind_mps);

    double k3_th = om + 0.5 * dt * k2_om;
    double k3_om = pendulum_accel(st, th + 0.5 * dt * k2_th, k3_th, neck_accel_x_mps2, neck_accel_y_mps2, headwind_mps);

    double k4_th = om + dt * k3_om;
    double k4_om = pendulum_accel(st, th + dt * k3_th, k4_th, neck_accel_x_mps2, neck_accel_y_mps2, headwind_mps);

    st->angle_rad = clamp_range(
        th + (dt / 6.0) * (k1_th + 2.0 * k2_th + 2.0 * k3_th + k4_th),
        -1.35,
        1.35
    );
    st->angular_vel_rad_s = om + (dt / 6.0) * (k1_om + 2.0 * k2_om + 2.0 * k3_om + k4_om);

    if (st->geometry == PRA_PDL_CHARM_HORIZONTAL_DIAMOND) {
        st->roll_twist_rad = 0.08 * sin(st->angle_rad);
        st->horizontal_diamond_locked = true;
    } else {
        st->roll_twist_rad = 0.25 * st->angle_rad;
    }
    st->orientation = pra_pdl_acc_quat_from_euler(st->roll_twist_rad, st->angle_rad, 0.0);

    double L = st->pivot_length_m;
    double m = st->charm_mass_kg;
    double v_sq = (L * st->angular_vel_rad_s) * (L * st->angular_vel_rad_s);
    st->kinetic_energy_j = 0.5 * m * v_sq;
    st->potential_energy_j = m * PRA_PDL_ACC_GRAVITY_MPS2 * L * (1.0 - cos(st->angle_rad));

    double charm_tension = m * (PRA_PDL_ACC_GRAVITY_MPS2 * cos(st->angle_rad) + v_sq / L);
    st->clasp_tension_n = fmax(0.0, charm_tension) + fmax(0.0, rider_grip_force_n);
    st->ribbon_flutter_amp = clamp_range(fabs(headwind_mps) * 0.045, 0.0, 0.35);
    return st->angle_rad;
}

size_t pra_pdl_acc_build_diamond_contour(
    double half_width_px,
    double half_height_px,
    double roll_rad,
    PraPdlAccVec2 *out_vertices,
    size_t max_vertices
) {
    if (!out_vertices || max_vertices < 4u) return 0u;
    double hw = (half_width_px > 0.5) ? half_width_px : 6.5;
    double hh = (half_height_px > 0.5) ? half_height_px : (hw / PRA_PDL_ACC_DIAMOND_ASPECT);
    double c = cos(roll_rad), s = sin(roll_rad);
    const double rx[4] = {hw, 0.0, -hw, 0.0};
    const double ry[4] = {0.0, hh, 0.0, -hh};
    for (size_t i = 0u; i < 4u; ++i) {
        out_vertices[i].x = rx[i] * c - ry[i] * s;
        out_vertices[i].y = rx[i] * s + ry[i] * c;
    }
    return 4u;
}

double pra_pdl_acc_ribbon_wave(double s_norm, double time_sec, double speed_mps) {
    double s = clamp_range(s_norm, 0.0, 1.0);
    double k = 6.283185307179586 * 1.4;
    double omega = 4.0 + 3.5 * fabs(speed_mps);
    return (s * s) * (0.08 + 0.04 * fabs(speed_mps)) * sin(k * s - omega * time_sec);
}

bool pra_pdl_acc_verify_clasp_safety(const PraPdlCharmState *st) {
    if (!st) return false;
    return st->clasp_tension_n >= 0.0 && st->clasp_tension_n <= PRA_PDL_ACC_MAX_CLASP_LOAD_N;
}
