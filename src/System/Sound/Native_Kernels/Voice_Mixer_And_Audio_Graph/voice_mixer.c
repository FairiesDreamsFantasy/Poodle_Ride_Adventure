/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Deterministic 32-Bus Audio Mixer & Graph Kernel (C11)
 */
#include "voice_mixer.h"
#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp_d(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

double pra_mixer_sanitize(double x) {
    if (!isfinite(x)) return 0.0;
    if (fabs(x) < 1e-24) return 0.0;
    return x;
}

double pra_mixer_db_to_linear(double db) {
    if (!isfinite(db)) return 0.0;
    if (db <= -144.0) return 0.0;
    if (db > 36.0) db = 36.0;
    return pow(10.0, db / 20.0);
}

double pra_mixer_linear_to_db(double lin) {
    if (!isfinite(lin) || lin <= 1e-7) return -140.0;
    return 20.0 * log10(lin);
}

double pra_mixer_time_const_coeff(double time_sec, double sample_rate) {
    double sr = clamp_d(sample_rate, PRA_MIXER_MIN_SR, PRA_MIXER_MAX_SR);
    if (!isfinite(time_sec) || time_sec <= 1e-6) return 1.0;
    return 1.0 - exp(-1.0 / (time_sec * sr));
}

void pra_smooth_param_init(pra_smooth_param_t *p, double initial, double time_sec,
                           double sample_rate, double min_val, double max_val) {
    if (!p) return;
    p->min_val = min_val;
    p->max_val = max_val;
    double v = clamp_d(pra_mixer_sanitize(initial), min_val, max_val);
    p->current = v;
    p->target = v;
    p->coeff = pra_mixer_time_const_coeff(time_sec, sample_rate);
}

void pra_smooth_param_set_target(pra_smooth_param_t *p, double target) {
    if (!p) return;
    p->target = clamp_d(pra_mixer_sanitize(target), p->min_val, p->max_val);
}

double pra_smooth_param_step(pra_smooth_param_t *p) {
    if (!p) return 0.0;
    double delta = p->target - p->current;
    if (fabs(delta) < 1e-12) {
        p->current = p->target;
    } else {
        p->current += delta * p->coeff;
    }
    return pra_mixer_sanitize(p->current);
}

void pra_equal_power_pan(double pan, double *gain_l, double *gain_r) {
    double p = clamp_d(pra_mixer_sanitize(pan), -1.0, 1.0);
    double theta = (p + 1.0) * (M_PI * 0.25);
    if (gain_l) *gain_l = cos(theta);
    if (gain_r) *gain_r = sin(theta);
}

void pra_equal_power_crossfade(double xfade, double *gain_a, double *gain_b) {
    double x = clamp_d(pra_mixer_sanitize(xfade), 0.0, 1.0);
    double theta = x * (M_PI * 0.5);
    if (gain_a) *gain_a = cos(theta);
    if (gain_b) *gain_b = sin(theta);
}

double pra_soft_clip_tanh(double x, double drive) {
    double clean = pra_mixer_sanitize(x);
    double d = clamp_d(pra_mixer_sanitize(drive), 0.25, 12.0);
    double norm = tanh(d);
    if (fabs(norm) < 1e-9) return clean;
    return tanh(clean * d) / norm;
}

static void init_bus_defaults(pra_mixer_bus_t *b, double sr) {
    memset(b, 0, sizeof(*b));
    b->parent_bus = -1;
    b->topological_order = -1;
    b->soft_clip_drive = 1.5;
    pra_smooth_param_init(&b->fader_gain, 1.0, 0.010, sr, 0.0, 8.0);
    pra_smooth_param_init(&b->pan, 0.0, 0.010, sr, -1.0, 1.0);
    b->meter.attack_coeff = pra_mixer_time_const_coeff(0.002, sr);
    b->meter.release_coeff = pra_mixer_time_const_coeff(0.250, sr);
}

int pra_mixer_init(pra_audio_mixer_t *m, double sample_rate, int32_t max_active_voices) {
    if (!m) return -1;
    memset(m, 0, sizeof(*m));
    m->sample_rate = clamp_d(sample_rate, PRA_MIXER_MIN_SR, PRA_MIXER_MAX_SR);
    if (max_active_voices < 4) max_active_voices = 4;
    if (max_active_voices > PRA_MIXER_MAX_VOICES) max_active_voices = PRA_MIXER_MAX_VOICES;
    m->max_active_voices = max_active_voices;
    m->bus_count = 9;

    for (int i = 0; i < PRA_MIXER_MAX_BUSES; ++i) {
        init_bus_defaults(&m->buses[i], m->sample_rate);
    }

    /* Master bus (root, no parent) */
    m->buses[PRA_BUS_MASTER].active = 1;
    m->buses[PRA_BUS_MASTER].parent_bus = -1;
    m->buses[PRA_BUS_MASTER].soft_clip_enabled = 1;
    m->buses[PRA_BUS_MASTER].soft_clip_drive = 1.25;

    /* Default routing for game buses */
    for (int i = 1; i <= PRA_BUS_BABYLONIAN_ISOLATED; ++i) {
        m->buses[i].active = 1;
        m->buses[i].parent_bus = PRA_BUS_MASTER;
    }

    return pra_mixer_rebuild_topology(m);
}

int pra_mixer_configure_bus(pra_audio_mixer_t *m, int32_t bus_id, int32_t parent_bus,
                            double gain_db, double pan, int32_t soft_clip) {
    if (!m || bus_id < 0 || bus_id >= PRA_MIXER_MAX_BUSES) return -1;
    if (bus_id == PRA_BUS_MASTER && parent_bus >= 0) return -2;
    if (parent_bus >= PRA_MIXER_MAX_BUSES || parent_bus == bus_id) return -3;

    pra_mixer_bus_t *b = &m->buses[bus_id];
    b->active = 1;
    b->parent_bus = parent_bus;
    b->soft_clip_enabled = soft_clip ? 1 : 0;
    pra_smooth_param_set_target(&b->fader_gain, pra_mixer_db_to_linear(gain_db));
    pra_smooth_param_set_target(&b->pan, pan);
    if (bus_id + 1 > m->bus_count) m->bus_count = bus_id + 1;
    return pra_mixer_rebuild_topology(m);
}

int pra_mixer_add_send(pra_audio_mixer_t *m, int32_t src_bus, int32_t dst_bus,
                       double gain_db, int32_t pre_fader) {
    if (!m || src_bus < 0 || src_bus >= PRA_MIXER_MAX_BUSES) return -1;
    if (dst_bus < 0 || dst_bus >= PRA_MIXER_MAX_BUSES || src_bus == dst_bus) return -2;
    if (src_bus == PRA_BUS_BABYLONIAN_ISOLATED && dst_bus == PRA_BUS_ENVIRONMENT_REVERB) {
        /* Babylonian audio stays isolated from crafted reverb send buses */
        return -4;
    }
    pra_mixer_bus_t *src = &m->buses[src_bus];
    if (src->send_count >= PRA_MIXER_MAX_SENDS) return -3;
    pra_bus_send_t *s = &src->sends[src->send_count++];
    s->target_bus = dst_bus;
    s->gain = pra_mixer_db_to_linear(gain_db);
    s->pre_fader = pre_fader ? 1 : 0;
    return pra_mixer_rebuild_topology(m);
}

int pra_mixer_rebuild_topology(pra_audio_mixer_t *m) {
    if (!m) return -1;
    int32_t in_degree[PRA_MIXER_MAX_BUSES];
    int32_t queue[PRA_MIXER_MAX_BUSES];
    int32_t head = 0, tail = 0;
    int32_t active_total = 0;

    memset(in_degree, 0, sizeof(in_degree));
    for (int i = 0; i < PRA_MIXER_MAX_BUSES; ++i) {
        if (!m->buses[i].active) continue;
        active_total++;
        int32_t p = m->buses[i].parent_bus;
        if (p >= 0 && p < PRA_MIXER_MAX_BUSES && m->buses[p].active) {
            in_degree[p]++;
        }
        for (int s = 0; s < m->buses[i].send_count; ++s) {
            int32_t dst = m->buses[i].sends[s].target_bus;
            if (dst >= 0 && dst < PRA_MIXER_MAX_BUSES && m->buses[dst].active) {
                in_degree[dst]++;
            }
        }
    }

    for (int i = 0; i < PRA_MIXER_MAX_BUSES; ++i) {
        if (m->buses[i].active && in_degree[i] == 0) {
            queue[tail++] = i;
        }
    }

    m->topo_count = 0;
    while (head < tail) {
        int32_t u = queue[head++];
        m->buses[u].topological_order = m->topo_count;
        m->topo_order[m->topo_count++] = u;

        int32_t p = m->buses[u].parent_bus;
        if (p >= 0 && p < PRA_MIXER_MAX_BUSES && m->buses[p].active) {
            if (--in_degree[p] == 0) queue[tail++] = p;
        }
        for (int s = 0; s < m->buses[u].send_count; ++s) {
            int32_t dst = m->buses[u].sends[s].target_bus;
            if (dst >= 0 && dst < PRA_MIXER_MAX_BUSES && m->buses[dst].active) {
                if (--in_degree[dst] == 0) queue[tail++] = dst;
            }
        }
    }

    return (m->topo_count == active_total) ? 0 : -5; /* -5 indicates DAG cycle */
}

void pra_mixer_clear_accumulators(pra_audio_mixer_t *m) {
    if (!m) return;
    for (int i = 0; i < PRA_MIXER_MAX_BUSES; ++i) {
        m->buses[i].accum_l = 0.0;
        m->buses[i].accum_r = 0.0;
    }
}

void pra_mixer_inject_bus(pra_audio_mixer_t *m, int32_t bus_id, double sample_l, double sample_r) {
    if (!m || bus_id < 0 || bus_id >= PRA_MIXER_MAX_BUSES) return;
    if (!m->buses[bus_id].active) return;
    m->buses[bus_id].accum_l += pra_mixer_sanitize(sample_l);
    m->buses[bus_id].accum_r += pra_mixer_sanitize(sample_r);
}

static void update_meter(pra_bus_meter_t *mt, double l, double r) {
    double al = fabs(l);
    double ar = fabs(r);
    if (al > 1.0 || ar > 1.0) mt->clip_samples++;

    double c_l = (al > mt->peak_l) ? mt->attack_coeff : mt->release_coeff;
    double c_r = (ar > mt->peak_r) ? mt->attack_coeff : mt->release_coeff;
    mt->peak_l = pra_mixer_sanitize(mt->peak_l + (al - mt->peak_l) * c_l);
    mt->peak_r = pra_mixer_sanitize(mt->peak_r + (ar - mt->peak_r) * c_r);

    mt->rms_sq_l = pra_mixer_sanitize(mt->rms_sq_l + (l * l - mt->rms_sq_l) * mt->release_coeff);
    mt->rms_sq_r = pra_mixer_sanitize(mt->rms_sq_r + (r * r - mt->rms_sq_r) * mt->release_coeff);
}

int pra_mixer_process_frame(pra_audio_mixer_t *m, double *master_l, double *master_r) {
    if (!m) return -1;
    int any_solo = 0;
    for (int i = 1; i < PRA_MIXER_MAX_BUSES; ++i) {
        if (m->buses[i].active && m->buses[i].solo) {
            any_solo = 1;
            break;
        }
    }

    for (int k = 0; k < m->topo_count; ++k) {
        int32_t id = m->topo_order[k];
        pra_mixer_bus_t *b = &m->buses[id];

        double in_l = pra_mixer_sanitize(b->accum_l);
        double in_r = pra_mixer_sanitize(b->accum_r);

        /* Pre-fader sends */
        for (int s = 0; s < b->send_count; ++s) {
            if (b->sends[s].pre_fader) {
                int32_t dst = b->sends[s].target_bus;
                double sg = b->sends[s].gain;
                m->buses[dst].accum_l += in_l * sg;
                m->buses[dst].accum_r += in_r * sg;
            }
        }

        double gain = pra_smooth_param_step(&b->fader_gain);
        double pan = pra_smooth_param_step(&b->pan);
        double pl = 0.7071067811865476, pr = 0.7071067811865476;
        pra_equal_power_pan(pan, &pl, &pr);

        int audible = !b->muted;
        if (id != PRA_BUS_MASTER && any_solo && !b->solo) audible = 0;

        double out_l = audible ? (in_l * gain * pl * 1.4142135623730951) : 0.0;
        double out_r = audible ? (in_r * gain * pr * 1.4142135623730951) : 0.0;

        if (b->soft_clip_enabled) {
            out_l = pra_soft_clip_tanh(out_l, b->soft_clip_drive);
            out_r = pra_soft_clip_tanh(out_r, b->soft_clip_drive);
        }

        b->out_l = pra_mixer_sanitize(out_l);
        b->out_r = pra_mixer_sanitize(out_r);
        update_meter(&b->meter, b->out_l, b->out_r);

        /* Post-fader sends */
        for (int s = 0; s < b->send_count; ++s) {
            if (!b->sends[s].pre_fader) {
                int32_t dst = b->sends[s].target_bus;
                double sg = b->sends[s].gain;
                m->buses[dst].accum_l += b->out_l * sg;
                m->buses[dst].accum_r += b->out_r * sg;
            }
        }

        if (b->parent_bus >= 0 && b->parent_bus < PRA_MIXER_MAX_BUSES) {
            m->buses[b->parent_bus].accum_l += b->out_l;
            m->buses[b->parent_bus].accum_r += b->out_r;
        }
    }

    if (master_l) *master_l = m->buses[PRA_BUS_MASTER].out_l;
    if (master_r) *master_r = m->buses[PRA_BUS_MASTER].out_r;
    return 0;
}

void pra_mixer_get_bus_meter_db(const pra_audio_mixer_t *m, int32_t bus_id,
                                double *peak_l_db, double *peak_r_db,
                                double *rms_l_db, double *rms_r_db) {
    if (!m || bus_id < 0 || bus_id >= PRA_MIXER_MAX_BUSES) return;
    const pra_bus_meter_t *mt = &m->buses[bus_id].meter;
    if (peak_l_db) *peak_l_db = pra_mixer_linear_to_db(mt->peak_l);
    if (peak_r_db) *peak_r_db = pra_mixer_linear_to_db(mt->peak_r);
    if (rms_l_db) *rms_l_db = pra_mixer_linear_to_db(sqrt(mt->rms_sq_l > 0.0 ? mt->rms_sq_l : 0.0));
    if (rms_r_db) *rms_r_db = pra_mixer_linear_to_db(sqrt(mt->rms_sq_r > 0.0 ? mt->rms_sq_r : 0.0));
}

int32_t pra_mixer_allocate_voice(pra_audio_mixer_t *m, uint32_t voice_id, int32_t bus_id,
                                 int32_t priority, double rms_level, int32_t is_protected_crafted) {
    if (!m || bus_id < 0 || bus_id >= PRA_MIXER_MAX_BUSES) return -1;
    int32_t free_slot = -1;
    int32_t active_count = 0;

    for (int32_t i = 0; i < m->max_active_voices; ++i) {
        if (m->voices[i].active) {
            active_count++;
            if (m->voices[i].voice_id == voice_id) {
                m->voices[i].bus_id = bus_id;
                m->voices[i].priority = priority;
                m->voices[i].rms_level = pra_mixer_sanitize(rms_level);
                m->voices[i].age_sec = 0.0;
                return i;
            }
        } else if (free_slot < 0) {
            free_slot = i;
        }
    }

    if (free_slot >= 0 && active_count < m->max_active_voices) {
        pra_voice_slot_t *v = &m->voices[free_slot];
        v->voice_id = voice_id;
        v->active = 1;
        v->bus_id = bus_id;
        v->priority = priority;
        v->age_sec = 0.0;
        v->rms_level = pra_mixer_sanitize(rms_level);
        v->is_protected_crafted = is_protected_crafted ? 1 : 0;
        return free_slot;
    }

    /* Priority culling for iPadOS WebAudio voice ceiling: never steal higher-priority or protected voices from lower */
    int32_t victim = -1;
    double lowest_score = 1e30;
    for (int32_t i = 0; i < m->max_active_voices; ++i) {
        const pra_voice_slot_t *v = &m->voices[i];
        if (!v->active) continue;
        if (v->is_protected_crafted && !is_protected_crafted) continue;
        if (v->priority > priority) continue;
        double score = (double)v->priority * 100.0 + v->rms_level * 20.0 - v->age_sec * 2.0;
        if (score < lowest_score) {
            lowest_score = score;
            victim = i;
        }
    }

    if (victim < 0) return -2; /* Admission denied; higher-priority voices protected */

    pra_voice_slot_t *v = &m->voices[victim];
    v->voice_id = voice_id;
    v->active = 1;
    v->bus_id = bus_id;
    v->priority = priority;
    v->age_sec = 0.0;
    v->rms_level = pra_mixer_sanitize(rms_level);
    v->is_protected_crafted = is_protected_crafted ? 1 : 0;
    return victim;
}

void pra_mixer_advance_voices(pra_audio_mixer_t *m, double dt_sec) {
    if (!m || !isfinite(dt_sec) || dt_sec <= 0.0) return;
    for (int32_t i = 0; i < m->max_active_voices; ++i) {
        if (m->voices[i].active) {
            m->voices[i].age_sec += dt_sec;
        }
    }
}

int32_t pra_mixer_count_active_voices(const pra_audio_mixer_t *m) {
    if (!m) return 0;
    int32_t count = 0;
    for (int32_t i = 0; i < m->max_active_voices; ++i) {
        if (m->voices[i].active) count++;
    }
    return count;
}

int pra_mixer_release_voice(pra_audio_mixer_t *m, uint32_t voice_id) {
    if (!m) return -1;
    for (int32_t i = 0; i < m->max_active_voices; ++i) {
        if (m->voices[i].active && m->voices[i].voice_id == voice_id) {
            m->voices[i].active = 0;
            return 0;
        }
    }
    return -2;
}
