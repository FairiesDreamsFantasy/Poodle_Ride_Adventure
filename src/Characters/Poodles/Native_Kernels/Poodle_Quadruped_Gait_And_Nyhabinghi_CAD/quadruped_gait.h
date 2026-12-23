/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_QUADRUPED_GAIT_H
#define PRA_PDL_QUADRUPED_GAIT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_GAIT_STEP_DIVISIONS      16u
#define PRA_PDL_GAIT_STD_A_GALLOP_MS     400.0
#define PRA_PDL_GAIT_STD_AA_GALLOP_MS    300.0
#define PRA_PDL_GAIT_NYHA_SLOW_MS        820.0
#define PRA_PDL_GAIT_NYHA_VSLOW_MS       1180.0

typedef enum PraPdlGaitStd {
    PRA_PDL_GAIT_STD_A = 1,
    PRA_PDL_GAIT_STD_AA = 2
} PraPdlGaitStd;

typedef enum PraPdlGaitRegime {
    PRA_PDL_REGIME_STAND = 0,
    PRA_PDL_REGIME_NYHA_VERY_SLOW = 1,
    PRA_PDL_REGIME_NYHA_SLOW = 2,
    PRA_PDL_REGIME_GALLOP_123 = 3
} PraPdlGaitRegime;

typedef struct PraPdlPawContact {
    bool in_stance;
    double vertical_force_n;
    double propulsive_shear_n;
    double swing_clearance_cm;
} PraPdlPawContact;

typedef struct PraPdlQuadrupedFrame {
    double master_phase_norm;
    uint32_t step_unit_16;
    uint32_t beat_123;
    double poodle_y_offset;
    double head_y_offset;
    double zmp_margin_cm;
    double stride_power_watts;
    PraPdlPawContact lf;
    PraPdlPawContact rf;
    PraPdlPawContact lh;
    PraPdlPawContact rh;
} PraPdlQuadrupedFrame;

typedef struct PraPdlQuadrupedSolver {
    PraPdlGaitStd standard;
    PraPdlGaitRegime regime;
    double mass_kg;
    double leg_length_cm;
    double phase_norm;
    double cumulative_distance_m;
} PraPdlQuadrupedSolver;

void pra_pdl_gait_init(PraPdlQuadrupedSolver *s, PraPdlGaitStd std_mode, double mass_kg, double leg_len_cm);
double pra_pdl_gait_period_ms(PraPdlGaitStd std_mode, PraPdlGaitRegime regime);
PraPdlQuadrupedFrame pra_pdl_gait_advance(
    PraPdlQuadrupedSolver *s,
    PraPdlGaitRegime regime,
    double dt_ms,
    double forward_speed_mps
);
double pra_pdl_gait_nyhabinghi_groove(double phase_norm, bool very_slow);
bool pra_pdl_gait_verify_zmp_stability(const PraPdlQuadrupedFrame *frame);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_QUADRUPED_GAIT_H */
