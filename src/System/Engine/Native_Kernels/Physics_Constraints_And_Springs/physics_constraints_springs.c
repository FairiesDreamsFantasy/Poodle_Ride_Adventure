/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file physics_constraints_springs.c
 * @brief Deterministic C11 critically-damped analytical spring, RK4 oscillator,
 *        Verlet rope/lead solver, and Head-Stability-preserving rider coupler.
 */

#include "physics_constraints_springs.h"
#include <math.h>
#include <string.h>

#define PRA_PHYS_EPS 1.0e-9

int32_t pra_spring_step_critical_exact(PraSpring1D *spring, double dt_sec) {
    if (!spring || !(dt_sec >= 0.0) || !(spring->omega_rad_s > PRA_PHYS_EPS)) {
        return PRA_PHYS_ERR_INVALID_ARG;
    }
    double w = spring->omega_rad_s;
    double x0 = spring->position - spring->target;
    double v0 = spring->velocity;
    double e = exp(-w * dt_sec);
    double c2 = v0 + w * x0;

    double xt = (x0 + c2 * dt_sec) * e;
    double vt = (c2 - w * (x0 + c2 * dt_sec)) * e;

    spring->position = spring->target + xt;
    spring->velocity = vt;
    return PRA_PHYS_ERR_OK;
}

static inline double spring_accel(double x_rel, double v, double w, double zeta) {
    return -2.0 * zeta * w * v - (w * w) * x_rel;
}

int32_t pra_spring_step_rk4(PraSpring1D *spring, double dt_sec) {
    if (!spring || !(dt_sec >= 0.0) || !(spring->omega_rad_s > PRA_PHYS_EPS)) {
        return PRA_PHYS_ERR_INVALID_ARG;
    }
    double w = spring->omega_rad_s;
    double z = (spring->damping_ratio >= 0.0) ? spring->damping_ratio : 1.0;
    double x = spring->position - spring->target;
    double v = spring->velocity;

    double k1_x = v;
    double k1_v = spring_accel(x, v, w, z);

    double k2_x = v + 0.5 * dt_sec * k1_v;
    double k2_v = spring_accel(x + 0.5 * dt_sec * k1_x, k2_x, w, z);

    double k3_x = v + 0.5 * dt_sec * k2_v;
    double k3_v = spring_accel(x + 0.5 * dt_sec * k2_x, k3_x, w, z);

    double k4_x = v + dt_sec * k3_v;
    double k4_v = spring_accel(x + dt_sec * k3_x, k4_x, w, z);

    x += (dt_sec / 6.0) * (k1_x + 2.0 * k2_x + 2.0 * k3_x + k4_x);
    v += (dt_sec / 6.0) * (k1_v + 2.0 * k2_v + 2.0 * k3_v + k4_v);

    spring->position = spring->target + x;
    spring->velocity = v;
    return PRA_PHYS_ERR_OK;
}

double pra_spring_energy(const PraSpring1D *spring, double mass) {
    if (!spring || !(mass > 0.0)) {
        return 0.0;
    }
    double x = spring->position - spring->target;
    double k = mass * spring->omega_rad_s * spring->omega_rad_s;
    return 0.5 * mass * spring->velocity * spring->velocity + 0.5 * k * x * x;
}

int32_t pra_verlet_chain_init(PraVerletChain *chain,
                              int32_t node_count,
                              double start_x, double start_y,
                              double segment_length_ft,
                              double gravity_fps2) {
    if (!chain || node_count < 2 || node_count > PRA_ROPE_MAX_NODES || !(segment_length_ft > PRA_PHYS_EPS)) {
        return PRA_PHYS_ERR_INVALID_ARG;
    }
    memset(chain, 0, sizeof(*chain));
    chain->node_count = node_count;
    chain->segment_length_ft = segment_length_ft;
    chain->gravity_fps2 = gravity_fps2;
    chain->damping = 0.992;

    for (int32_t i = 0; i < node_count; ++i) {
        double nx = start_x + (double)i * segment_length_ft;
        double ny = start_y;
        chain->nodes[i].x = nx;
        chain->nodes[i].y = ny;
        chain->nodes[i].prev_x = nx;
        chain->nodes[i].prev_y = ny;
        chain->nodes[i].pinned = (i == 0) ? 1u : 0u;
    }
    return PRA_PHYS_ERR_OK;
}

int32_t pra_verlet_chain_step(PraVerletChain *chain,
                              double anchor_x, double anchor_y,
                              int32_t has_end_pin,
                              double end_x, double end_y,
                              double dt_sec,
                              int32_t constraint_iterations) {
    if (!chain || chain->node_count < 2 || !(dt_sec >= 0.0)) {
        return PRA_PHYS_ERR_INVALID_ARG;
    }
    double dt2 = dt_sec * dt_sec;
    chain->nodes[0].pinned = 1u;
    chain->nodes[0].x = anchor_x;
    chain->nodes[0].y = anchor_y;
    chain->nodes[0].prev_x = anchor_x;
    chain->nodes[0].prev_y = anchor_y;

    int32_t last = chain->node_count - 1;
    chain->nodes[last].pinned = has_end_pin ? 1u : 0u;
    if (has_end_pin) {
        chain->nodes[last].x = end_x;
        chain->nodes[last].y = end_y;
        chain->nodes[last].prev_x = end_x;
        chain->nodes[last].prev_y = end_y;
    }

    /* Verlet integration step */
    for (int32_t i = 1; i < chain->node_count; ++i) {
        PraVerletNode *n = &chain->nodes[i];
        if (n->pinned) continue;
        double vx = (n->x - n->prev_x) * chain->damping;
        double vy = (n->y - n->prev_y) * chain->damping;
        n->prev_x = n->x;
        n->prev_y = n->y;
        n->x += vx;
        n->y += vy - chain->gravity_fps2 * dt2;
    }

    /* Jakobsen distance-constraint relaxation */
    int32_t iters = (constraint_iterations > 0) ? constraint_iterations : 8;
    for (int32_t it = 0; it < iters; ++it) {
        for (int32_t i = 0; i < chain->node_count - 1; ++i) {
            PraVerletNode *a = &chain->nodes[i];
            PraVerletNode *b = &chain->nodes[i + 1];
            double dx = b->x - a->x;
            double dy = b->y - a->y;
            double dist = hypot(dx, dy);
            if (dist <= PRA_PHYS_EPS) continue;
            double diff = (dist - chain->segment_length_ft) / dist;
            if (!a->pinned && !b->pinned) {
                a->x += 0.5 * dx * diff;
                a->y += 0.5 * dy * diff;
                b->x -= 0.5 * dx * diff;
                b->y -= 0.5 * dy * diff;
            } else if (a->pinned && !b->pinned) {
                b->x -= dx * diff;
                b->y -= dy * diff;
            } else if (!a->pinned && b->pinned) {
                a->x += dx * diff;
                a->y += dy * diff;
            }
        }
    }
    return PRA_PHYS_ERR_OK;
}

int32_t pra_rider_coupling_init(PraRiderCouplingState *state) {
    if (!state) return PRA_PHYS_ERR_INVALID_ARG;
    memset(state, 0, sizeof(*state));
    state->lean_spring.omega_rad_s = 14.0;
    state->lean_spring.damping_ratio = 1.0;
    state->collar_tension_spring.omega_rad_s = 18.0;
    state->collar_tension_spring.damping_ratio = 1.0;
    return PRA_PHYS_ERR_OK;
}

int32_t pra_rider_coupling_step(PraRiderCouplingState *state,
                                double poodle_rhythm_y_offset,
                                double target_rider_lean_y,
                                int32_t collar_grasped,
                                double dt_sec) {
    if (!state || !(dt_sec >= 0.0)) {
        return PRA_PHYS_ERR_INVALID_ARG;
    }
    state->lean_spring.target = target_rider_lean_y;
    pra_spring_step_critical_exact(&state->lean_spring, dt_sec);

    state->collar_tension_spring.target = collar_grasped ? 1.0 : 0.0;
    pra_spring_step_critical_exact(&state->collar_tension_spring, dt_sec);

    state->poodle_rhythm_y_offset = poodle_rhythm_y_offset;
    state->rider_lean_y_offset = state->lean_spring.position;

    /*
     * STANDARDIZATION "A" HEAD STABILITY INVARIANT:
     * Poodle head height is strictly locked to poodle_rhythm_y_offset and
     * MUST NOT inherit rider_lean_y_offset when the rider leans forward.
     */
    state->poodle_head_y_offset = poodle_rhythm_y_offset;
    return PRA_PHYS_ERR_OK;
}
