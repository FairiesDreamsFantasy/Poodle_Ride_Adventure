/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rhythm_clock.h"

#include <math.h>

void pra_pdl_rhythm_init(PraPdlRhythmClock *clk, PraPdlGaitCadence cadence, bool is_crafted_poodle) {
    if (!clk) return;
    clk->phase_01 = 0.0;
    clk->unit_index_16 = 0u;
    clk->cycle_count = 0u;
    clk->cadence = cadence;
    clk->is_crafted_poodle = is_crafted_poodle;
}

double pra_pdl_rhythm_period_ms(PraPdlGaitCadence cadence) {
    switch (cadence) {
        case PRA_PDL_CAD_NYHABINGHI_VSLOW:
            return PRA_PDL_RHYTHM_NYHABINGHI_VSLOW_MS;
        case PRA_PDL_CAD_NYHABINGHI_SLOW:
            return PRA_PDL_RHYTHM_NYHABINGHI_SLOW_MS;
        case PRA_PDL_CAD_GALLOP_AA_300MS:
            return PRA_PDL_RHYTHM_GALLOP_AA_MS;
        case PRA_PDL_CAD_GALLOP_A_400MS:
            return PRA_PDL_RHYTHM_GALLOP_A_MS;
        case PRA_PDL_CAD_STOPPED:
        default:
            return 0.0;
    }
}

PraPdlRhythmTick pra_pdl_rhythm_advance(PraPdlRhythmClock *clk, double dt_ms) {
    PraPdlRhythmTick tick = {false, 0u, 0u, 0.0, 0.0};
    if (!clk || !clk->is_crafted_poodle || dt_ms <= 0.0) {
        return tick;
    }
    double period = pra_pdl_rhythm_period_ms(clk->cadence);
    tick.period_ms = period;
    if (period <= 0.0) return tick;

    double prev_phase = clk->phase_01;
    uint32_t prev_unit = (uint32_t)floor(prev_phase * (double)PRA_PDL_RHYTHM_STEP_UNITS) & 15u;
    double raw_next = prev_phase + (fmin(period * 0.45, dt_ms) / period);
    if (raw_next >= 1.0) {
        clk->cycle_count += 1u;
        raw_next -= floor(raw_next);
    }
    clk->phase_01 = raw_next;
    uint32_t next_unit = (uint32_t)floor(raw_next * (double)PRA_PDL_RHYTHM_STEP_UNITS) & 15u;
    clk->unit_index_16 = next_unit;
    tick.unit_index_16 = next_unit;

    if (next_unit != prev_unit) {
        if (clk->cadence == PRA_PDL_CAD_GALLOP_A_400MS || clk->cadence == PRA_PDL_CAD_GALLOP_AA_300MS) {
            /* 1-2-3 gallop units on 16-unit ring: units 0, 4, 9 */
            if (next_unit == 0u) {
                tick.pulse_fired = true; tick.beat_ordinal = 1u; tick.accent_gain = 1.00;
            } else if (next_unit == 4u) {
                tick.pulse_fired = true; tick.beat_ordinal = 2u; tick.accent_gain = 0.84;
            } else if (next_unit == 9u) {
                tick.pulse_fired = true; tick.beat_ordinal = 3u; tick.accent_gain = 0.92;
            }
        } else {
            /* Nyhabinghi slow / very-slow drum cadence: lub-dub heartbeat units 0, 3, 8, 12 */
            if (next_unit == 0u) {
                tick.pulse_fired = true; tick.beat_ordinal = 1u; tick.accent_gain = 1.00;
            } else if (next_unit == 3u) {
                tick.pulse_fired = true; tick.beat_ordinal = 2u; tick.accent_gain = 0.72;
            } else if (next_unit == 8u || next_unit == 12u) {
                tick.pulse_fired = true; tick.beat_ordinal = 3u; tick.accent_gain = 0.80;
            }
        }
    }
    return tick;
}
