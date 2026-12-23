/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "echo_room_acoustics.h"

#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static const double kOctaveFreqsHz[PRA_PDL_ECHO_BANDS] = {
    125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0
};

static const PraPdlRoomAcousticSpec kRoomSpecs[PRA_PDL_ECHO_AREA_COUNT] = {
    /* Foyer: marble stone + high grand ceiling, crisp early bounces */
    {PRA_PDL_AREA_FOYER, 1480.0, 790.0, 0.08, true, 7.49367, {0.03, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11, 0.15}},
    /* Garden: open outdoor zone, dynamic early echo toggled off */
    {PRA_PDL_AREA_GARDEN, 18000.0, 4200.0, 0.96, false, 17.1428, {0.62, 0.68, 0.74, 0.80, 0.86, 0.90, 0.93, 0.95}},
    /* Porch: semi-open timber roof and stone rail */
    {PRA_PDL_AREA_PORCH, 920.0, 510.0, 0.54, true, 7.21568, {0.26, 0.30, 0.34, 0.38, 0.42, 0.46, 0.51, 0.56}},
    /* Tea Room: upholstery + porcelain tables + warm wood paneling */
    {PRA_PDL_AREA_TEA_ROOM, 410.0, 340.0, 0.05, true, 4.82353, {0.14, 0.16, 0.19, 0.22, 0.25, 0.28, 0.32, 0.37}},
    /* Dishwasher Room: reflective ceramic tile + stainless drums */
    {PRA_PDL_AREA_DISHWASHER_ROOM, 240.0, 232.0, 0.03, true, 4.13793, {0.04, 0.04, 0.05, 0.06, 0.07, 0.09, 0.12, 0.16}},
    /* Lobby Elevator: brushed steel cabin at NE corner */
    {PRA_PDL_AREA_LOBBY_ELEVATOR, 38.0, 68.0, 0.02, true, 2.23529, {0.02, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11}},
    /* Rugged Play Field: open field, zero enclosed box feedback */
    {PRA_PDL_AREA_RUGGED_FIELD, 24000.0, 5600.0, 0.98, false, 17.1428, {0.72, 0.78, 0.84, 0.88, 0.91, 0.94, 0.96, 0.98}},
    /* Storybook Hall: vaulted timber & quiet archival tapestries */
    {PRA_PDL_AREA_STORYBOOK_HALL, 840.0, 560.0, 0.06, true, 6.00000, {0.16, 0.18, 0.21, 0.24, 0.27, 0.31, 0.35, 0.40}}
};

PraPdlRoomAcousticSpec pra_pdl_echo_get_room_spec(PraPdlEchoAreaId area) {
    uint32_t idx = (uint32_t)area;
    if (idx >= PRA_PDL_ECHO_AREA_COUNT) idx = 0u;
    return kRoomSpecs[idx];
}

double pra_pdl_echo_air_attenuation_db_per_m(double freq_hz, double temp_c, double rel_humidity) {
    double f = fmax(60.0, freq_hz);
    double tk = fmax(220.0, temp_c + 273.15);
    double rh = fmax(5.0, fmin(100.0, rel_humidity));
    double t_rel = tk / 293.15;
    double psat = pow(10.0, -6.8346 * pow(273.16 / tk, 1.261) + 4.6151);
    double h = rh * psat;
    double fr_o = 24.0 + 40400.0 * h * ((0.02 + h) / (0.391 + h));
    double fr_n = pow(t_rel, -0.5) * (9.0 + 280.0 * h * exp(-4.17 * (pow(t_rel, -1.0 / 3.0) - 1.0)));
    double f2 = f * f;
    double term_c = 1.84e-11 * sqrt(t_rel);
    double term_o = 0.01275 * exp(-2239.1 / tk) / (fr_o + f2 / fr_o);
    double term_n = 0.1068 * exp(-3352.0 / tk) / (fr_n + f2 / fr_n);
    double alpha_np = f2 * (term_c + pow(t_rel, -2.5) * (term_o + term_n));
    return 8.685889638 * alpha_np;
}

double pra_pdl_echo_compute_eyring_rt60(const PraPdlRoomAcousticSpec *room, uint32_t band_index) {
    if (!room || !room->echo_enabled || band_index >= PRA_PDL_ECHO_BANDS) return 0.0;
    double alpha = fmax(0.005, fmin(0.995, room->band_alpha[band_index]));
    double mfp = (room->surface_area_m2 > 1e-6) ? (4.0 * room->volume_m3 / room->surface_area_m2) : room->mean_free_path_m;
    double neg_ln = -log(1.0 - alpha);
    double air_db_m = pra_pdl_echo_air_attenuation_db_per_m(kOctaveFreqsHz[band_index], 21.0, 48.0);
    double air_np_m = air_db_m / 4.342944819;
    double denom = (room->surface_area_m2 * neg_ln) + (4.0 * air_np_m * room->volume_m3);
    if (denom <= 1e-9 || mfp <= 0.0) return 0.0;
    double rt60 = (0.161 * room->volume_m3) / denom;
    return rt60 * (1.0 - 0.65 * fmax(0.0, fmin(1.0, room->openness_factor)));
}

PraPdlEchoTapProfile pra_pdl_echo_build_profile(
    PraPdlEchoPoodleId poodle,
    PraPdlEchoAreaId area,
    double listener_distance_m,
    double temp_c
) {
    PraPdlEchoTapProfile p;
    memset(&p, 0, sizeof(p));
    p.poodle = poodle;
    p.area = area;

    /* Babylonian isolation: no crafted acoustic echo tailoring */
    if (poodle == PRA_PDL_ECHO_BABYLONIAN) {
        p.active = false;
        p.lowpass_cutoff_hz = 1600.0;
        return p;
    }

    PraPdlRoomAcousticSpec room = pra_pdl_echo_get_room_spec(area);
    double sound_mps = PRA_PDL_ECHO_SPEED_OF_SOUND_MPS * sqrt(fmax(220.0, temp_c + 273.15) / 293.15);
    double temp_scale = PRA_PDL_ECHO_SPEED_OF_SOUND_MPS / sound_mps;

    if (poodle == PRA_PDL_ECHO_ANNINNE_AMELIA) {
        p.tap1_ms = PRA_PDL_ECHO_ANNINNE_TAP1_MS * temp_scale;
        p.tap2_ms = PRA_PDL_ECHO_ANNINNE_TAP2_MS * temp_scale;
    } else {
        p.tap1_ms = PRA_PDL_ECHO_CORE_TAP1_MS * temp_scale;
        p.tap2_ms = PRA_PDL_ECHO_CORE_TAP2_MS * temp_scale;
    }

    p.rt60_1khz_s = pra_pdl_echo_compute_eyring_rt60(&room, 3u);
    p.active = room.echo_enabled;
    if (!p.active) {
        p.tap1_gain = 0.0;
        p.tap2_gain = 0.0;
        p.feedback_gain = 0.0;
        p.direct_wet_mix = 0.0;
        p.lowpass_cutoff_hz = 8000.0;
        return p;
    }

    double dist = fmax(0.5, fmin(60.0, listener_distance_m));
    double room_reflect = 1.0 - room.band_alpha[3];
    double scale = 1.0 - 0.55 * room.openness_factor;
    p.tap1_gain = fmin(0.48, 0.34 * room_reflect * scale * (1.0 / (1.0 + 0.04 * dist)));
    p.tap2_gain = fmin(0.32, 0.62 * p.tap1_gain);
    double rt60_norm = fmax(0.15, fmin(2.6, p.rt60_1khz_s));
    p.feedback_gain = fmin(0.68, 0.14 + 0.20 * rt60_norm * scale);
    p.direct_wet_mix = fmin(0.42, 0.12 + 0.16 * rt60_norm * scale);
    p.lowpass_cutoff_hz = 2800.0 + 3600.0 * (1.0 - room.band_alpha[6]);
    p.stereo_pan_tap1 = -0.35;
    p.stereo_pan_tap2 = +0.35;
    return p;
}

bool pra_pdl_echo_state_init(PraPdlEchoDelayState *st, double *buf_l, double *buf_r, uint32_t cap, double sr) {
    if (!st || !buf_l || !buf_r || cap < 64u || sr < 8000.0) return false;
    st->ring_l = buf_l;
    st->ring_r = buf_r;
    st->capacity = cap;
    st->write_pos = 0u;
    st->sample_rate_hz = sr;
    st->lp_state_l = 0.0;
    st->lp_state_r = 0.0;
    memset(buf_l, 0, (size_t)cap * sizeof(double));
    memset(buf_r, 0, (size_t)cap * sizeof(double));
    return true;
}

static inline double read_frac(const double *ring, uint32_t cap, uint32_t wpos, double delay_samples) {
    double clamped = fmax(1.0, fmin((double)(cap - 2u), delay_samples));
    double pos = (double)wpos - clamped;
    while (pos < 0.0) pos += (double)cap;
    uint32_t i0 = (uint32_t)pos % cap;
    uint32_t i1 = (i0 + 1u) % cap;
    double frac = pos - floor(pos);
    return ring[i0] * (1.0 - frac) + ring[i1] * frac;
}

void pra_pdl_echo_process_block(
    PraPdlEchoDelayState *st,
    const PraPdlEchoTapProfile *profile,
    const double *mono_in,
    PraPdlStereoSample *stereo_out,
    size_t frames
) {
    if (!st || !profile || !mono_in || !stereo_out) return;
    double d1_samples = (profile->tap1_ms * 0.001) * st->sample_rate_hz;
    double d2_samples = (profile->tap2_ms * 0.001) * st->sample_rate_hz;
    double lp_a = exp(-2.0 * M_PI * fmax(200.0, profile->lowpass_cutoff_hz) / st->sample_rate_hz);
    double dry = 1.0 - (0.35 * profile->direct_wet_mix);

    for (size_t i = 0; i < frames; ++i) {
        double x = mono_in[i];
        if (!profile->active) {
            stereo_out[i].left = x;
            stereo_out[i].right = x;
            continue;
        }
        double r1 = read_frac(st->ring_l, st->capacity, st->write_pos, d1_samples);
        double r2 = read_frac(st->ring_r, st->capacity, st->write_pos, d2_samples);
        st->lp_state_l = (1.0 - lp_a) * r1 + lp_a * st->lp_state_l;
        st->lp_state_r = (1.0 - lp_a) * r2 + lp_a * st->lp_state_r;

        double cross_l = st->lp_state_l * profile->tap1_gain + st->lp_state_r * (0.28 * profile->tap2_gain);
        double cross_r = st->lp_state_r * profile->tap2_gain + st->lp_state_l * (0.28 * profile->tap1_gain);

        st->ring_l[st->write_pos] = x + profile->feedback_gain * st->lp_state_r;
        st->ring_r[st->write_pos] = x + profile->feedback_gain * st->lp_state_l;
        st->write_pos = (st->write_pos + 1u) % st->capacity;

        stereo_out[i].left = dry * x + profile->direct_wet_mix * cross_l;
        stereo_out[i].right = dry * x + profile->direct_wet_mix * cross_r;
    }
}
