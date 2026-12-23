/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file physics_constraints_springs.h
 * @brief Closed-form critically-damped springs, RK4 damped harmonic oscillators,
 *        Verlet rope/lead distance constraints, and Standardization "A"
 *        Poodle-Rider lean coupler preserving Head Stability.
 */

#ifndef PRA_ENGINE_PHYSICS_CONSTRAINTS_SPRINGS_H
#define PRA_ENGINE_PHYSICS_CONSTRAINTS_SPRINGS_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ROPE_MAX_NODES      32

#define PRA_PHYS_ERR_OK          0
#define PRA_PHYS_ERR_INVALID_ARG (-1)

typedef struct PraSpring1D {
    double position;
    double velocity;
    double target;
    double omega_rad_s;    /* natural angular frequency */
    double damping_ratio;  /* zeta: 1.0 = critically damped */
} PraSpring1D;

typedef struct PraVerletNode {
    double  x;
    double  y;
    double  prev_x;
    double  prev_y;
    uint8_t pinned;
} PraVerletNode;

typedef struct PraVerletChain {
    PraVerletNode nodes[PRA_ROPE_MAX_NODES];
    int32_t       node_count;
    double        segment_length_ft;
    double        gravity_fps2;
    double        damping;
} PraVerletChain;

typedef struct PraRiderCouplingState {
    PraSpring1D lean_spring;
    PraSpring1D collar_tension_spring;
    double      poodle_rhythm_y_offset;
    double      rider_lean_y_offset;
    double      poodle_head_y_offset; /* MUST equal poodle_rhythm_y_offset */
} PraRiderCouplingState;

int32_t pra_spring_step_critical_exact(PraSpring1D *spring, double dt_sec);
int32_t pra_spring_step_rk4(PraSpring1D *spring, double dt_sec);
double  pra_spring_energy(const PraSpring1D *spring, double mass);

int32_t pra_verlet_chain_init(PraVerletChain *chain,
                              int32_t node_count,
                              double start_x, double start_y,
                              double segment_length_ft,
                              double gravity_fps2);

int32_t pra_verlet_chain_step(PraVerletChain *chain,
                              double anchor_x, double anchor_y,
                              int32_t has_end_pin,
                              double end_x, double end_y,
                              double dt_sec,
                              int32_t constraint_iterations);

int32_t pra_rider_coupling_init(PraRiderCouplingState *state);

int32_t pra_rider_coupling_step(PraRiderCouplingState *state,
                                double poodle_rhythm_y_offset,
                                double target_rider_lean_y,
                                int32_t collar_grasped,
                                double dt_sec);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_PHYSICS_CONSTRAINTS_SPRINGS_H */
