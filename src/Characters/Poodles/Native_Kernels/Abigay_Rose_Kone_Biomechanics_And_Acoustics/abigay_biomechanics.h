/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_ABIGAY_BIOMECHANICS_H
#define PRA_PDL_ABIGAY_BIOMECHANICS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_ABIGAY_BARK_MAIN_GAIN      0.5125
#define PRA_PDL_ABIGAY_BARK_BASELINE       0.5000
#define PRA_PDL_ABIGAY_PETTING_GAIN        1.0400
#define PRA_PDL_ABIGAY_GALLOP_PERIOD_MS    400.0
#define PRA_PDL_ABIGAY_ECHO_PRIMARY_MS     150.0
#define PRA_PDL_ABIGAY_ECHO_SECONDARY_MS   300.0
#define PRA_PDL_ABIGAY_NOSE_ROUGHNESS      0.1400
#define PRA_PDL_ABIGAY_STEP_UNITS          16u

typedef enum PraPdlAbigayGaitMode {
    PRA_PDL_ABIGAY_IDLE = 0,
    PRA_PDL_ABIGAY_NYHABINGHI_VERY_SLOW = 1,
    PRA_PDL_ABIGAY_NYHABINGHI_SLOW = 2,
    PRA_PDL_ABIGAY_GALLOP_123 = 3,
    PRA_PDL_ABIGAY_JUMP_ARC = 4
} PraPdlAbigayGaitMode;

typedef struct PraPdlAbigayKinetics {
    double phase_norm;
    double elapsed_ms;
    double poodle_y_offset;
    double rider_lean_y_offset;
    double head_y_offset;
    double nose_mirror_radiance;
    double echo_tap_1_gain;
    double echo_tap_2_gain;
    uint32_t beat_index;
    PraPdlAbigayGaitMode mode;
    bool dry_nose_verified;
    bool head_stability_locked;
} PraPdlAbigayKinetics;

typedef struct PraPdlAbigayBarkEnvelope {
    double peak_gain;
    double carrier_hz;
    double modulator_hz;
    double duration_ms;
    double tap1_delay_ms;
    double tap2_delay_ms;
    bool is_bow_default;
} PraPdlAbigayBarkEnvelope;

void pra_pdl_abigay_init(PraPdlAbigayKinetics *st);
void pra_pdl_abigay_step(
    PraPdlAbigayKinetics *st,
    PraPdlAbigayGaitMode mode,
    double dt_ms,
    double rider_lean_delta,
    double cos_view_angle,
    bool indoor_echo_active
);
PraPdlAbigayBarkEnvelope pra_pdl_abigay_synthesize_bark(bool use_classic_mode, double pitch_scale);
double pra_pdl_abigay_nyhabinghi_pulse(double phase_norm, bool very_slow);
double pra_pdl_abigay_dry_nose_brdf(double cos_half_angle, double roughness);
double pra_pdl_abigay_gallop_vertical_bob(double phase_norm, uint32_t *out_beat_123);
bool pra_pdl_abigay_verify_head_invariant(const PraPdlAbigayKinetics *st, double epsilon);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_ABIGAY_BIOMECHANICS_H */
