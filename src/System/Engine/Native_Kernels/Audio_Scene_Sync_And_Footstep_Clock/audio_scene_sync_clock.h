/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file audio_scene_sync_clock.h
 * @brief Audio-visual footstep & gallop lookahead clock (Std A 400ms, Std AA
 *        300ms, Nyhabinghi slow walk), surface-aware landing audio descriptor
 *        synthesizer, and generation-token pause/exit cancellation guard.
 */

#ifndef PRA_ENGINE_AUDIO_SCENE_SYNC_CLOCK_H
#define PRA_ENGINE_AUDIO_SCENE_SYNC_CLOCK_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ABIGAY_ELEGANT_BARK_YIP_GAIN 0.5125 /* +2.5% above 0.500 baseline */
#define PRA_PETTING_GAIN_STD_A           1.040  /* +4% Abigay/Anninne/Dymond */
#define PRA_PETTING_GAIN_ABIGAIL         1.050  /* +5% Abigail Marigold */
#define PRA_GALLOP_STD_A_PERIOD_MS       400.0
#define PRA_GALLOP_STD_AA_PERIOD_MS      300.0

#define PRA_SYNC_ERR_OK                  0
#define PRA_SYNC_ERR_INVALID_ARG         (-1)
#define PRA_SYNC_ERR_BABYLONIAN_ISOLATED (-10)
#define PRA_SYNC_ERR_STALE_TOKEN         (-11)

typedef struct PraFootstepClock {
    uint32_t poodle_id;
    uint32_t active_gait;
    uint64_t cancellation_token;
    double   phase_ms;
    double   period_ms;
    uint32_t beat_index;       /* 0, 1, 2 for 1-2-3 gallop */
    int32_t  paused;
} PraFootstepClock;

typedef struct PraScheduledAudioTrigger {
    int32_t  triggered;
    uint32_t beat_index;
    uint32_t surface_id;
    uint64_t token;
    double   audio_time_sec;
    double   gain;
    double   pitch_ratio;
    double   forelimb_share;   /* 0.62 */
    double   hindlimb_share;   /* 0.38 */
} PraScheduledAudioTrigger;

int32_t pra_sync_clock_init(PraFootstepClock *clk, uint32_t poodle_id);
int32_t pra_sync_clock_invalidate(PraFootstepClock *clk);
int32_t pra_sync_clock_set_paused(PraFootstepClock *clk, int32_t paused);

int32_t pra_sync_clock_advance(PraFootstepClock *clk,
                               uint32_t gait_mode,
                               uint32_t surface_id,
                               double audio_now_sec,
                               double dt_ms,
                               PraScheduledAudioTrigger *out_trig);

int32_t pra_sync_build_landing_trigger(const PraFootstepClock *clk,
                                       uint64_t expected_token,
                                       uint32_t surface_id,
                                       double impact_vz_fps,
                                       double audio_now_sec,
                                       PraScheduledAudioTrigger *out_trig);

double  pra_sync_petting_gain_for_poodle(uint32_t poodle_id);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_AUDIO_SCENE_SYNC_CLOCK_H */
