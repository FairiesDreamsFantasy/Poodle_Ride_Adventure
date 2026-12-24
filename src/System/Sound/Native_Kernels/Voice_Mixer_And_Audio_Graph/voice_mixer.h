/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Deterministic 32-Bus Audio Mixer & Graph Kernel (C11 Header)
 */
#ifndef PRA_SOUND_VOICE_MIXER_AND_AUDIO_GRAPH_H
#define PRA_SOUND_VOICE_MIXER_AND_AUDIO_GRAPH_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MIXER_MAX_BUSES 32
#define PRA_MIXER_MAX_SENDS 4
#define PRA_MIXER_MAX_VOICES 64
#define PRA_MIXER_MIN_SR 8000.0
#define PRA_MIXER_MAX_SR 192000.0

typedef enum pra_mixer_bus_id {
    PRA_BUS_MASTER = 0,
    PRA_BUS_POODLE_VOCALS = 1,
    PRA_BUS_HOOFSTEPS = 2,
    PRA_BUS_JUMP_LANDINGS = 3,
    PRA_BUS_ENVIRONMENT_REVERB = 4,
    PRA_BUS_AMBIENCE = 5,
    PRA_BUS_BGM = 6,
    PRA_BUS_UI_TTS = 7,
    PRA_BUS_BABYLONIAN_ISOLATED = 8
} pra_mixer_bus_id_t;

typedef struct pra_smooth_param {
    double current;
    double target;
    double coeff;
    double min_val;
    double max_val;
} pra_smooth_param_t;

typedef struct pra_bus_send {
    int32_t target_bus;
    double gain;
    int32_t pre_fader;
} pra_bus_send_t;

typedef struct pra_bus_meter {
    double peak_l;
    double peak_r;
    double rms_sq_l;
    double rms_sq_r;
    double attack_coeff;
    double release_coeff;
    uint64_t clip_samples;
} pra_bus_meter_t;

typedef struct pra_mixer_bus {
    int32_t active;
    int32_t muted;
    int32_t solo;
    int32_t parent_bus;
    int32_t topological_order;
    int32_t soft_clip_enabled;
    double soft_clip_drive;
    pra_smooth_param_t fader_gain;
    pra_smooth_param_t pan;
    pra_bus_send_t sends[PRA_MIXER_MAX_SENDS];
    int32_t send_count;
    pra_bus_meter_t meter;
    double accum_l;
    double accum_r;
    double out_l;
    double out_r;
} pra_mixer_bus_t;

typedef struct pra_voice_slot {
    uint32_t voice_id;
    int32_t active;
    int32_t bus_id;
    int32_t priority;
    double age_sec;
    double rms_level;
    int32_t is_protected_crafted;
} pra_voice_slot_t;

typedef struct pra_audio_mixer {
    double sample_rate;
    int32_t bus_count;
    int32_t topo_order[PRA_MIXER_MAX_BUSES];
    int32_t topo_count;
    int32_t max_active_voices;
    pra_mixer_bus_t buses[PRA_MIXER_MAX_BUSES];
    pra_voice_slot_t voices[PRA_MIXER_MAX_VOICES];
} pra_audio_mixer_t;

double pra_mixer_sanitize(double x);
double pra_mixer_db_to_linear(double db);
double pra_mixer_linear_to_db(double lin);
double pra_mixer_time_const_coeff(double time_sec, double sample_rate);

void pra_smooth_param_init(pra_smooth_param_t *p, double initial, double time_sec,
                           double sample_rate, double min_val, double max_val);
void pra_smooth_param_set_target(pra_smooth_param_t *p, double target);
double pra_smooth_param_step(pra_smooth_param_t *p);

void pra_equal_power_pan(double pan, double *gain_l, double *gain_r);
void pra_equal_power_crossfade(double xfade, double *gain_a, double *gain_b);
double pra_soft_clip_tanh(double x, double drive);

int pra_mixer_init(pra_audio_mixer_t *m, double sample_rate, int32_t max_active_voices);
int pra_mixer_configure_bus(pra_audio_mixer_t *m, int32_t bus_id, int32_t parent_bus,
                            double gain_db, double pan, int32_t soft_clip);
int pra_mixer_add_send(pra_audio_mixer_t *m, int32_t src_bus, int32_t dst_bus,
                       double gain_db, int32_t pre_fader);
int pra_mixer_rebuild_topology(pra_audio_mixer_t *m);
void pra_mixer_clear_accumulators(pra_audio_mixer_t *m);
void pra_mixer_inject_bus(pra_audio_mixer_t *m, int32_t bus_id, double sample_l, double sample_r);
int pra_mixer_process_frame(pra_audio_mixer_t *m, double *master_l, double *master_r);
void pra_mixer_get_bus_meter_db(const pra_audio_mixer_t *m, int32_t bus_id,
                                double *peak_l_db, double *peak_r_db,
                                double *rms_l_db, double *rms_r_db);

int32_t pra_mixer_allocate_voice(pra_audio_mixer_t *m, uint32_t voice_id, int32_t bus_id,
                                 int32_t priority, double rms_level, int32_t is_protected_crafted);
void pra_mixer_advance_voices(pra_audio_mixer_t *m, double dt_sec);
int32_t pra_mixer_count_active_voices(const pra_audio_mixer_t *m);
int pra_mixer_release_voice(pra_audio_mixer_t *m, uint32_t voice_id);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SOUND_VOICE_MIXER_AND_AUDIO_GRAPH_H */
