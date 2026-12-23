/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "animal_poodle_behavior.h"

#include <math.h>
#include <string.h>

static double pra_babylonian_jitter(uint32_t tick) {
    uint32_t x = tick * 2654435761u ^ 0x9E3779B9u;
    x ^= x >> 16;
    int32_t centered = (int32_t)(x & 15u) - 7;
    return (double)centered * 0.85;
}

bool pra_ai_poodle_is_babylonian(PraAiPoodleId id) {
    return id == PRA_AI_POODLE_OLGA_OLIVIA || id == PRA_AI_POODLE_PRISCILLA;
}

PraAiPoodleSpec pra_ai_poodle_lookup_spec(PraAiPoodleId id) {
    PraAiPoodleSpec s;
    memset(&s, 0, sizeof(s));
    s.id = id;

    switch (id) {
        case PRA_AI_POODLE_ABIGAY:
            s.lineage = PRA_AI_LINEAGE_CRAFTED;
            s.nose_standard = PRA_AI_NOSE_WARM_DRY_STD_A;
            s.bark_base_gain = 0.5125;
            s.petting_gain = 1.040;
            s.gallop_period_ms = 400.0;
            s.echo_early_ms = 150.0;
            s.echo_late_ms = 300.0;
            s.tail_angle_deg = 35.0;
            s.uses_crafted_gallop = true;
            s.uses_crafted_jump = true;
            s.defaults_to_bow_bark = true;
            s.valid = true;
            return s;
        case PRA_AI_POODLE_ANNINNE_AMELIA:
            s.lineage = PRA_AI_LINEAGE_CRAFTED;
            s.nose_standard = PRA_AI_NOSE_WARM_DRY_STD_A;
            s.bark_base_gain = 0.5000;
            s.petting_gain = 1.040;
            s.gallop_period_ms = 400.0;
            s.echo_early_ms = 120.0;
            s.echo_late_ms = 250.0;
            s.tail_angle_deg = 45.0;
            s.uses_crafted_gallop = true;
            s.uses_crafted_jump = true;
            s.defaults_to_bow_bark = true;
            s.valid = true;
            return s;
        case PRA_AI_POODLE_DYMOND:
            s.lineage = PRA_AI_LINEAGE_CRAFTED;
            s.nose_standard = PRA_AI_NOSE_WARM_DRY_STD_A;
            s.bark_base_gain = 0.5000;
            s.petting_gain = 1.040;
            s.gallop_period_ms = 400.0;
            s.echo_early_ms = 150.0;
            s.echo_late_ms = 300.0;
            s.tail_angle_deg = 38.0;
            s.uses_crafted_gallop = true;
            s.uses_crafted_jump = true;
            s.defaults_to_bow_bark = true;
            s.valid = true;
            return s;
        case PRA_AI_POODLE_ABIGAIL:
            s.lineage = PRA_AI_LINEAGE_CRAFTED;
            s.nose_standard = PRA_AI_NOSE_WARM_DRY_STD_A;
            s.bark_base_gain = 0.5000;
            s.petting_gain = 1.050;
            s.gallop_period_ms = 300.0;
            s.echo_early_ms = 150.0;
            s.echo_late_ms = 300.0;
            s.tail_angle_deg = 36.0;
            s.uses_crafted_gallop = true;
            s.uses_crafted_jump = true;
            s.defaults_to_bow_bark = true;
            s.valid = true;
            return s;
        case PRA_AI_POODLE_CLASSIC_WHITE_A:
            s.lineage = PRA_AI_LINEAGE_CLASSIC;
            s.nose_standard = PRA_AI_NOSE_WARM_DRY_STD_A;
            s.bark_base_gain = 0.5000;
            s.petting_gain = 1.000;
            s.gallop_period_ms = 400.0;
            s.echo_early_ms = 150.0;
            s.echo_late_ms = 300.0;
            s.tail_angle_deg = 30.0;
            s.uses_crafted_gallop = true;
            s.uses_crafted_jump = true;
            s.defaults_to_bow_bark = false; /* Classic white MUST stay Classic_A */
            s.valid = true;
            return s;
        case PRA_AI_POODLE_CLASSIC_WHITE_AA:
            s.lineage = PRA_AI_LINEAGE_CLASSIC;
            s.nose_standard = PRA_AI_NOSE_WARM_DRY_STD_A;
            s.bark_base_gain = 0.5000;
            s.petting_gain = 1.000;
            s.gallop_period_ms = 300.0;
            s.echo_early_ms = 150.0;
            s.echo_late_ms = 300.0;
            s.tail_angle_deg = 30.0;
            s.uses_crafted_gallop = true;
            s.uses_crafted_jump = true;
            s.defaults_to_bow_bark = false; /* Classic white MUST stay Classic_AA */
            s.valid = true;
            return s;
        case PRA_AI_POODLE_OLGA_OLIVIA:
        case PRA_AI_POODLE_PRISCILLA:
            s.lineage = PRA_AI_LINEAGE_BABYLONIAN;
            s.nose_standard = PRA_AI_NOSE_COLD_WET_STD_C;
            s.bark_base_gain = 0.3500;
            s.petting_gain = 0.800;
            s.gallop_period_ms = 0.0; /* Strictly isolated: no 300/400ms gallop */
            s.echo_early_ms = 0.0;
            s.echo_late_ms = 0.0;
            s.tail_angle_deg = 12.0;
            s.uses_crafted_gallop = false;
            s.uses_crafted_jump = false;
            s.defaults_to_bow_bark = false;
            s.valid = true;
            return s;
        default:
            /* Zero-Fallback Policy: unknown ID returns valid=false */
            s.valid = false;
            return s;
    }
}

double pra_ai_poodle_head_y_stable(double base_y_px, double poodle_y_offset, double rider_y_offset) {
    (void)rider_y_offset;
    double by = isfinite(base_y_px) ? base_y_px : 0.0;
    double py = isfinite(poodle_y_offset) ? poodle_y_offset : 0.0;
    return by + py;
}

double pra_ai_poodle_gallop_beat_phase(double elapsed_ms, double period_ms, uint32_t *out_beat_1_to_3) {
    if (!isfinite(elapsed_ms) || !isfinite(period_ms) || period_ms <= 0.0) {
        if (out_beat_1_to_3) *out_beat_1_to_3 = 0u;
        return 0.0;
    }
    double cycle = period_ms * 3.0;
    double t = fmod(elapsed_ms, cycle);
    if (t < 0.0) t += cycle;
    uint32_t beat = (uint32_t)floor(t / period_ms) + 1u;
    if (beat > 3u) beat = 3u;
    if (out_beat_1_to_3) *out_beat_1_to_3 = beat;
    return t / cycle;
}

PraAiBehaviorDecision pra_ai_poodle_decide_behavior(const PraAiBehaviorInput *in) {
    PraAiBehaviorDecision out;
    memset(&out, 0, sizeof(out));
    if (in == NULL) return out;

    PraAiPoodleSpec spec = pra_ai_poodle_lookup_spec(in->poodle_id);
    if (!spec.valid) {
        return out;
    }

    double speed = (isfinite(in->speed_fps) && in->speed_fps > 0.0) ? in->speed_fps : 0.0;
    double base_y = isfinite(in->base_y_px) ? in->base_y_px : 0.0;
    double poodle_y = isfinite(in->poodle_y_offset) ? in->poodle_y_offset : 0.0;
    double rider_y = isfinite(in->rider_y_offset) ? in->rider_y_offset : 0.0;

    out.tail_angle_deg = spec.tail_angle_deg;
    out.petting_audio_gain = in->being_petted ? spec.petting_gain : 0.0;

    if (spec.lineage == PRA_AI_LINEAGE_BABYLONIAN) {
        out.gait = speed > 0.1 ? PRA_AI_GAIT_BABYLONIAN_JERKY : PRA_AI_GAIT_IDLE;
        out.active_period_ms = 0.0;
        out.chaotic_jitter_px = speed > 0.1 ? pra_babylonian_jitter(in->tick_index) : 0.0;
        out.head_y_px = base_y + poodle_y + out.chaotic_jitter_px;
        out.torso_y_px = base_y + poodle_y + rider_y * 0.5;
        out.allow_crafted_jump_synth = false;
        out.allow_elegant_gallop_synth = false;
        return out;
    }

    /* Crafted & Classic Poodles: strict Head Stability */
    out.head_y_px = pra_ai_poodle_head_y_stable(base_y, poodle_y, rider_y);
    out.torso_y_px = base_y + poodle_y + (in->collar_grasped ? rider_y * 0.35 : rider_y * 0.20);
    out.chaotic_jitter_px = 0.0;
    out.allow_crafted_jump_synth = spec.uses_crafted_jump;
    out.allow_elegant_gallop_synth = spec.uses_crafted_gallop;

    if (in->jump_requested && spec.uses_crafted_jump) {
        out.gait = speed >= 8.0 ? PRA_AI_GAIT_RUNNING_JUMP : PRA_AI_GAIT_STANDING_JUMP;
        out.active_period_ms = spec.gallop_period_ms;
        return out;
    }

    if (speed < 0.25) {
        out.gait = PRA_AI_GAIT_IDLE;
        out.active_period_ms = 0.0;
    } else if (speed < 2.2) {
        out.gait = PRA_AI_GAIT_NYHABINGHI_VERY_SLOW;
        out.active_period_ms = 920.0;
    } else if (speed < 4.8) {
        out.gait = PRA_AI_GAIT_NYHABINGHI_SLOW;
        out.active_period_ms = 680.0;
    } else if (speed < 9.5 || in->stamina_0_to_1 < 0.12) {
        out.gait = PRA_AI_GAIT_TROT;
        out.active_period_ms = 480.0;
    } else {
        out.gait = PRA_AI_GAIT_GALLOP_123;
        out.active_period_ms = spec.gallop_period_ms;
    }
    return out;
}
