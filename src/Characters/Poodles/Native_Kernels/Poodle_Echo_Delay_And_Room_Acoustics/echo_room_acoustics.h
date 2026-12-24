/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_ECHO_ROOM_ACOUSTICS_H
#define PRA_PDL_ECHO_ROOM_ACOUSTICS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_ECHO_BANDS               8u
#define PRA_PDL_ECHO_AREA_COUNT          8u
#define PRA_PDL_ECHO_ANNINNE_TAP1_MS     120.0
#define PRA_PDL_ECHO_ANNINNE_TAP2_MS     250.0
#define PRA_PDL_ECHO_CORE_TAP1_MS        150.0
#define PRA_PDL_ECHO_CORE_TAP2_MS        300.0
#define PRA_PDL_ECHO_SPEED_OF_SOUND_MPS  343.2

typedef enum PraPdlEchoPoodleId {
    PRA_PDL_ECHO_ABIGAY = 0,
    PRA_PDL_ECHO_ANNINNE_AMELIA = 1,
    PRA_PDL_ECHO_DYMOND = 2,
    PRA_PDL_ECHO_ABIGAIL = 3,
    PRA_PDL_ECHO_CLASSIC = 4,
    PRA_PDL_ECHO_BABYLONIAN = 5
} PraPdlEchoPoodleId;

typedef enum PraPdlEchoAreaId {
    PRA_PDL_AREA_FOYER = 0,
    PRA_PDL_AREA_GARDEN = 1,
    PRA_PDL_AREA_PORCH = 2,
    PRA_PDL_AREA_TEA_ROOM = 3,
    PRA_PDL_AREA_DISHWASHER_ROOM = 4,
    PRA_PDL_AREA_LOBBY_ELEVATOR = 5,
    PRA_PDL_AREA_RUGGED_FIELD = 6,
    PRA_PDL_AREA_STORYBOOK_HALL = 7
} PraPdlEchoAreaId;

typedef struct PraPdlRoomAcousticSpec {
    PraPdlEchoAreaId area;
    double volume_m3;
    double surface_area_m2;
    double openness_factor;
    bool echo_enabled;
    double mean_free_path_m;
    double band_alpha[PRA_PDL_ECHO_BANDS];
} PraPdlRoomAcousticSpec;

typedef struct PraPdlEchoTapProfile {
    PraPdlEchoPoodleId poodle;
    PraPdlEchoAreaId area;
    bool active;
    double tap1_ms;
    double tap2_ms;
    double tap1_gain;
    double tap2_gain;
    double feedback_gain;
    double lowpass_cutoff_hz;
    double rt60_1khz_s;
    double direct_wet_mix;
    double stereo_pan_tap1;
    double stereo_pan_tap2;
} PraPdlEchoTapProfile;

typedef struct PraPdlStereoSample {
    double left;
    double right;
} PraPdlStereoSample;

typedef struct PraPdlEchoDelayState {
    double *ring_l;
    double *ring_r;
    uint32_t capacity;
    uint32_t write_pos;
    double sample_rate_hz;
    double lp_state_l;
    double lp_state_r;
} PraPdlEchoDelayState;

PraPdlRoomAcousticSpec pra_pdl_echo_get_room_spec(PraPdlEchoAreaId area);
double pra_pdl_echo_compute_eyring_rt60(const PraPdlRoomAcousticSpec *room, uint32_t band_index);
double pra_pdl_echo_air_attenuation_db_per_m(double freq_hz, double temp_c, double rel_humidity);
PraPdlEchoTapProfile pra_pdl_echo_build_profile(
    PraPdlEchoPoodleId poodle,
    PraPdlEchoAreaId area,
    double listener_distance_m,
    double temp_c
);
bool pra_pdl_echo_state_init(PraPdlEchoDelayState *st, double *buf_l, double *buf_r, uint32_t cap, double sr);
void pra_pdl_echo_process_block(
    PraPdlEchoDelayState *st,
    const PraPdlEchoTapProfile *profile,
    const double *mono_in,
    PraPdlStereoSample *stereo_out,
    size_t frames
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_ECHO_ROOM_ACOUSTICS_H */
