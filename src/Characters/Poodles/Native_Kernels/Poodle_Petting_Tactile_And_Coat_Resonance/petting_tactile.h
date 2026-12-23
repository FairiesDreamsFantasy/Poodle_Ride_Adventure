/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_PETTING_TACTILE_H
#define PRA_PDL_PETTING_TACTILE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_PET_GAIN_ABIGAY     1.040
#define PRA_PDL_PET_GAIN_ANNINNE    1.040
#define PRA_PDL_PET_GAIN_DYMOND     1.040
#define PRA_PDL_PET_GAIN_ABIGAIL    1.050

typedef enum PraPdlPettingProfileId {
    PRA_PDL_PET_UNKNOWN = 0,
    PRA_PDL_PET_ABIGAY = 1,
    PRA_PDL_PET_ANNINNE = 2,
    PRA_PDL_PET_DYMOND = 3,
    PRA_PDL_PET_ABIGAIL = 4
} PraPdlPettingProfileId;

typedef struct PraPdlPettingState {
    PraPdlPettingProfileId profile_id;
    double target_gain;
    double curl_compression_mm;
    double curl_velocity_mm_s;
    double friction_audio_rms;
    double warmth_affection_norm;
    double biquad_z1;
    double biquad_z2;
    bool crafted_route_verified;
} PraPdlPettingState;

void pra_pdl_pet_init(PraPdlPettingState *st, PraPdlPettingProfileId id);
double pra_pdl_pet_gain_for_profile(PraPdlPettingProfileId id);
double pra_pdl_pet_step(
    PraPdlPettingState *st,
    double palm_pressure_n,
    double stroke_speed_mps,
    double dt_sec,
    double sample_rate_hz
);
bool pra_pdl_pet_verify_gain_lock(const PraPdlPettingState *st);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_PETTING_TACTILE_H */
