/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "grooming_pompom.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

PraPdlPomPomSpec pra_pdl_groom_get_spec(PraPdlCoatStyle style, double base_radius_cm) {
    PraPdlPomPomSpec spec;
    double r = fmax(1.5, fmin(28.0, base_radius_cm));
    spec.rest_radius_cm = r;
    spec.rest_volume_cm3 = (4.0 / 3.0) * M_PI * r * r * r;

    switch (style) {
        case PRA_PDL_COAT_LONG_WAVY_ANNINNE:
            spec.curl_frequency_hz = 2.4;
            spec.wave_amplitude_cm = 1.65;
            spec.spring_k_n_per_m = 42.0;
            spec.damping_ratio = 0.28;
            break;
        case PRA_PDL_COAT_TEDDY_CURL:
            spec.curl_frequency_hz = 5.6;
            spec.wave_amplitude_cm = 0.95;
            spec.spring_k_n_per_m = 68.0;
            spec.damping_ratio = 0.36;
            break;
        case PRA_PDL_COAT_SLENDER_MARIGOLD:
            spec.curl_frequency_hz = 4.2;
            spec.wave_amplitude_cm = 0.78;
            spec.spring_k_n_per_m = 60.0;
            spec.damping_ratio = 0.32;
            break;
        case PRA_PDL_COAT_CLASSIC_CONTINENTAL:
        default:
            spec.curl_frequency_hz = 6.0;
            spec.wave_amplitude_cm = 1.10;
            spec.spring_k_n_per_m = 74.0;
            spec.damping_ratio = 0.38;
            break;
    }
    return spec;
}

PraPdlSquashDeformation pra_pdl_groom_conserve_volume(double rest_radius_cm, double vertical_squash) {
    PraPdlSquashDeformation d;
    double r = fmax(1.5, fmin(28.0, rest_radius_cm));
    double sy = fmax(0.55, fmin(1.45, vertical_squash));
    /* Incompressible Jacobian determinant det(F) = sx * sy * sz = 1 => sx = sz = 1/sqrt(sy) */
    double lateral = 1.0 / sqrt(sy);
    double v_rest = (4.0 / 3.0) * M_PI * r * r * r;
    double v_def = (4.0 / 3.0) * M_PI * (r * lateral) * (r * sy) * (r * lateral);
    d.scale_x = lateral;
    d.scale_y = sy;
    d.scale_z = lateral;
    d.volume_cm3 = v_def;
    d.volume_error_rel = fabs(v_def - v_rest) / v_rest;
    return d;
}

PraPdlHelixPoint pra_pdl_groom_eval_curl(
    const PraPdlPomPomSpec *spec,
    double phase_t,
    double time_s,
    double poodle_y_offset
) {
    PraPdlHelixPoint pt;
    double t = fmax(0.0, fmin(1.0, phase_t));
    double amp = spec ? spec->wave_amplitude_cm : 1.0;
    double freq = spec ? spec->curl_frequency_hz : 4.5;
    double r = spec ? spec->rest_radius_cm : 6.0;

    double omega = 2.0 * M_PI * freq;
    double angle = omega * t + 1.8 * sin(2.0 * M_PI * 1.3 * time_s);
    double rad = amp * (0.25 + 0.75 * sin(M_PI * t));
    pt.x = rad * cos(angle);
    pt.y = poodle_y_offset + (r * (1.0 - 2.0 * t));
    pt.z = rad * sin(angle);

    double tx = -rad * omega * sin(angle);
    double ty = -2.0 * r;
    double tz = rad * omega * cos(angle);
    double mag = sqrt(tx * tx + ty * ty + tz * tz);
    if (mag < 1e-12) mag = 1.0;
    pt.tangent_x = tx / mag;
    pt.tangent_y = ty / mag;
    pt.tangent_z = tz / mag;
    return pt;
}

void pra_pdl_groom_step_ear_pendulum(
    PraPdlEarPendulumState *ear,
    double base_accel_x_mps2,
    double base_accel_y_mps2,
    double dt_s
) {
    if (!ear || dt_s <= 0.0) return;
    double dt = fmin(0.033, dt_s);
    double len = fmax(0.05, ear->length_m);
    double g_eff = 9.80665 + base_accel_y_mps2;
    double damp = fmax(0.0, fmin(5.0, ear->damping));

    /* RK4 integration for driven damped pendulum */
    double th = ear->theta_rad;
    double om = ear->omega_rad_s;

    double k1_th = om;
    double k1_om = -(g_eff / len) * sin(th) - (base_accel_x_mps2 / len) * cos(th) - damp * om;

    double th2 = th + 0.5 * dt * k1_th;
    double om2 = om + 0.5 * dt * k1_om;
    double k2_th = om2;
    double k2_om = -(g_eff / len) * sin(th2) - (base_accel_x_mps2 / len) * cos(th2) - damp * om2;

    double th3 = th + 0.5 * dt * k2_th;
    double om3 = om + 0.5 * dt * k2_om;
    double k3_th = om3;
    double k3_om = -(g_eff / len) * sin(th3) - (base_accel_x_mps2 / len) * cos(th3) - damp * om3;

    double th4 = th + dt * k3_th;
    double om4 = om + dt * k3_om;
    double k4_th = om4;
    double k4_om = -(g_eff / len) * sin(th4) - (base_accel_x_mps2 / len) * cos(th4) - damp * om4;

    ear->theta_rad = fmax(-1.35, fmin(1.35, th + (dt / 6.0) * (k1_th + 2.0 * k2_th + 2.0 * k3_th + k4_th)));
    ear->omega_rad_s = om + (dt / 6.0) * (k1_om + 2.0 * k2_om + 2.0 * k3_om + k4_om);
}
