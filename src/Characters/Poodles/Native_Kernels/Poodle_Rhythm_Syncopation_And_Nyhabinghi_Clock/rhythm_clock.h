/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_RHYTHM_NYHABINGHI_CLOCK_H
#define PRA_PDL_RHYTHM_NYHABINGHI_CLOCK_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_RHYTHM_GALLOP_A_MS           400.0
#define PRA_PDL_RHYTHM_GALLOP_AA_MS          300.0
#define PRA_PDL_RHYTHM_NYHABINGHI_SLOW_MS    820.0
#define PRA_PDL_RHYTHM_NYHABINGHI_VSLOW_MS   1180.0
#define PRA_PDL_RHYTHM_STEP_UNITS            16u

typedef enum PraPdlGaitCadence {
    PRA_PDL_CAD_STOPPED = 0,
    PRA_PDL_CAD_NYHABINGHI_VSLOW = 1,
    PRA_PDL_CAD_NYHABINGHI_SLOW = 2,
    PRA_PDL_CAD_GALLOP_A_400MS = 3,
    PRA_PDL_CAD_GALLOP_AA_300MS = 4
} PraPdlGaitCadence;

typedef struct PraPdlRhythmClock {
    double phase_01;
    uint32_t unit_index_16;
    uint64_t cycle_count;
    PraPdlGaitCadence cadence;
    bool is_crafted_poodle;
} PraPdlRhythmClock;

typedef struct PraPdlRhythmTick {
    bool pulse_fired;
    uint32_t beat_ordinal;
    uint32_t unit_index_16;
    double accent_gain;
    double period_ms;
} PraPdlRhythmTick;

void pra_pdl_rhythm_init(PraPdlRhythmClock *clk, PraPdlGaitCadence cadence, bool is_crafted_poodle);
double pra_pdl_rhythm_period_ms(PraPdlGaitCadence cadence);
PraPdlRhythmTick pra_pdl_rhythm_advance(PraPdlRhythmClock *clk, double dt_ms);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_RHYTHM_NYHABINGHI_CLOCK_H */
