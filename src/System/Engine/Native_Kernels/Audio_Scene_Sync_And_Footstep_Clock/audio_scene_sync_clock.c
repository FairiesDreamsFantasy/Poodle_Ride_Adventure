/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file audio_scene_sync_clock.c
 * @brief Deterministic C11 audio-visual footstep clock, 62%/38% landing audio
 *        scheduler, and strict pause/exit cancellation & Babylonian isolation.
 */

#include "audio_scene_sync_clock.h"
#include <math.h>
#include <string.h>

static int32_t is_babylonian_poodle(uint32_t poodle_id) {
    return (poodle_id == 90u || poodle_id == 91u) ? 1 : 0;
}

int32_t pra_sync_clock_init(PraFootstepClock *clk, uint32_t poodle_id) {
    if (!clk) return PRA_SYNC_ERR_INVALID_ARG;
    memset(clk, 0, sizeof(*clk));
    if (is_babylonian_poodle(poodle_id)) {
        return PRA_SYNC_ERR_BABYLONIAN_ISOLATED;
    }
    clk->poodle_id = poodle_id;
    clk->cancellation_token = 1ULL;
    clk->period_ms = (poodle_id == 4u) ? PRA_GALLOP_STD_AA_PERIOD_MS : PRA_GALLOP_STD_A_PERIOD_MS;
    return PRA_SYNC_ERR_OK;
}

int32_t pra_sync_clock_invalidate(PraFootstepClock *clk) {
    if (!clk) return PRA_SYNC_ERR_INVALID_ARG;
    clk->cancellation_token++;
    clk->phase_ms = 0.0;
    clk->beat_index = 0u;
    return PRA_SYNC_ERR_OK;
}

int32_t pra_sync_clock_set_paused(PraFootstepClock *clk, int32_t paused) {
    if (!clk) return PRA_SYNC_ERR_INVALID_ARG;
    clk->paused = paused ? 1 : 0;
    if (clk->paused) {
        /* Pausing immediately bumps token so queued jump/landing audio cannot fire late */
        clk->cancellation_token++;
    }
    return PRA_SYNC_ERR_OK;
}

static double period_for_gait_ms(uint32_t poodle_id, uint32_t gait_mode) {
    switch (gait_mode) {
        case 1u: return 1120.0; /* Nyhabinghi slow walk */
        case 2u: return 760.0;  /* Walk */
        case 3u: return 540.0;  /* Trot */
        case 4u: return (poodle_id == 4u) ? PRA_GALLOP_STD_AA_PERIOD_MS : PRA_GALLOP_STD_A_PERIOD_MS;
        case 5u: return PRA_GALLOP_STD_AA_PERIOD_MS;
        default: return 0.0;    /* Idle */
    }
}

int32_t pra_sync_clock_advance(PraFootstepClock *clk,
                               uint32_t gait_mode,
                               uint32_t surface_id,
                               double audio_now_sec,
                               double dt_ms,
                               PraScheduledAudioTrigger *out_trig) {
    if (!clk || !out_trig || !(dt_ms >= 0.0)) {
        return PRA_SYNC_ERR_INVALID_ARG;
    }
    memset(out_trig, 0, sizeof(*out_trig));
    if (is_babylonian_poodle(clk->poodle_id)) {
        return PRA_SYNC_ERR_BABYLONIAN_ISOLATED;
    }
    if (clk->paused || gait_mode == 0u) {
        return PRA_SYNC_ERR_OK;
    }

    double period = period_for_gait_ms(clk->poodle_id, gait_mode);
    if (period <= 0.0) return PRA_SYNC_ERR_OK;

    /* 1-2-3 gallop sub-beat interval is period / 3 */
    double beat_interval = (gait_mode >= 4u) ? (period / 3.0) : (period * 0.5);
    clk->active_gait = gait_mode;
    clk->period_ms = period;
    clk->phase_ms += dt_ms;

    if (clk->phase_ms >= beat_interval) {
        clk->phase_ms = fmod(clk->phase_ms, beat_interval);
        uint32_t beat = clk->beat_index;
        clk->beat_index = (gait_mode >= 4u) ? ((beat + 1u) % 3u) : ((beat + 1u) % 2u);

        out_trig->triggered = 1;
        out_trig->beat_index = beat;
        out_trig->surface_id = surface_id;
        out_trig->token = clk->cancellation_token;
        out_trig->audio_time_sec = audio_now_sec + 0.004; /* 4 ms lookahead */
        out_trig->gain = (beat == 0u) ? 0.92 : ((beat == 1u) ? 0.78 : 0.85);
        out_trig->pitch_ratio = (beat == 0u) ? 1.0 : ((beat == 1u) ? 1.04 : 0.97);
        out_trig->forelimb_share = 0.62;
        out_trig->hindlimb_share = 0.38;
    }
    return PRA_SYNC_ERR_OK;
}

int32_t pra_sync_build_landing_trigger(const PraFootstepClock *clk,
                                       uint64_t expected_token,
                                       uint32_t surface_id,
                                       double impact_vz_fps,
                                       double audio_now_sec,
                                       PraScheduledAudioTrigger *out_trig) {
    if (!clk || !out_trig) return PRA_SYNC_ERR_INVALID_ARG;
    memset(out_trig, 0, sizeof(*out_trig));
    if (is_babylonian_poodle(clk->poodle_id)) {
        return PRA_SYNC_ERR_BABYLONIAN_ISOLATED;
    }
    if (clk->paused || clk->cancellation_token != expected_token) {
        return PRA_SYNC_ERR_STALE_TOKEN;
    }

    double speed = fabs(impact_vz_fps);
    double gain = fmin(1.0, fmax(0.22, speed / 18.0));
    double pitch = 0.92 + 0.16 * fmin(1.0, speed / 22.0);

    out_trig->triggered = 1;
    out_trig->beat_index = 0u;
    out_trig->surface_id = surface_id;
    out_trig->token = expected_token;
    out_trig->audio_time_sec = audio_now_sec + 0.002;
    out_trig->gain = gain;
    out_trig->pitch_ratio = pitch;
    out_trig->forelimb_share = 0.62;
    out_trig->hindlimb_share = 0.38;
    return PRA_SYNC_ERR_OK;
}

double pra_sync_petting_gain_for_poodle(uint32_t poodle_id) {
    if (poodle_id == 4u) return PRA_PETTING_GAIN_ABIGAIL;
    if (poodle_id == 1u || poodle_id == 2u || poodle_id == 3u || poodle_id == 5u) {
        return PRA_PETTING_GAIN_STD_A;
    }
    return 0.0;
}
