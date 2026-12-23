/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "babylonian_isolation.h"

#include <math.h>

uint32_t pra_pdl_babylon_xorshift32(uint32_t *state) {
    if (!state) return 0x6D2B79F5u;
    uint32_t x = (*state == 0u) ? 0x9E3779B9u : *state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    *state = x;
    return x;
}

static double unit_bipolar(uint32_t raw) {
    return ((double)(raw & 0x00FFFFFFu) / (double)0x00FFFFFFu) * 2.0 - 1.0;
}

void pra_pdl_babylon_init(PraPdlBabylonianSandboxState *st, PraPdlBabylonianSubject subject, uint32_t seed) {
    if (!st) return;
    st->subject = subject;
    st->rng_state = (seed == 0u) ? 0x517CC1B7u : seed;
    st->superficial_dx = 0.0;
    st->superficial_dy = 0.0;
    st->noise_petting_sample = 0.0;
    st->chaotic_bark_hz = 412.0;
    st->uses_step_16 = false;
    st->uses_gallop_123 = false;
    st->uses_elegant_bark = false;
    st->uses_crafted_jump = false;
    st->warm_and_dry_nose = false; /* Standardization "C" cold & wet nose only */
}

void pra_pdl_babylon_step_chaotic(PraPdlBabylonianSandboxState *st, double dt_ms) {
    if (!st || dt_ms < 0.0) return;
    uint32_t r1 = pra_pdl_babylon_xorshift32(&st->rng_state);
    uint32_t r2 = pra_pdl_babylon_xorshift32(&st->rng_state);
    uint32_t r3 = pra_pdl_babylon_xorshift32(&st->rng_state);

    /* Jerky unsmoothed superficial 2-D offsets; zero 16-unit step / gallop / jump coupling */
    st->superficial_dx = 2.4 * unit_bipolar(r1);
    st->superficial_dy = 3.1 * unit_bipolar(r2);
    st->noise_petting_sample = 0.38 * unit_bipolar(r3);
    st->chaotic_bark_hz = 380.0 + 190.0 * (0.5 * (unit_bipolar(r1 ^ r3) + 1.0));

    st->uses_step_16 = false;
    st->uses_gallop_123 = false;
    st->uses_elegant_bark = false;
    st->uses_crafted_jump = false;
    st->warm_and_dry_nose = false;
}

uint32_t pra_pdl_babylon_audit_quarantine(const PraPdlBabylonianSandboxState *st) {
    if (!st) return PRA_PDL_BAB_FLAG_FORBID_ELEGANT_BARK;
    uint32_t mask = PRA_PDL_BAB_FLAG_OK;
    if (st->uses_step_16) mask |= PRA_PDL_BAB_FLAG_FORBID_STEP16;
    if (st->uses_gallop_123) mask |= PRA_PDL_BAB_FLAG_FORBID_GALLOP_123;
    if (st->uses_elegant_bark) mask |= PRA_PDL_BAB_FLAG_FORBID_ELEGANT_BARK;
    if (st->uses_crafted_jump) mask |= PRA_PDL_BAB_FLAG_FORBID_CRAFTED_JUMP;
    if (st->warm_and_dry_nose) mask |= PRA_PDL_BAB_FLAG_FORBID_DRY_NOSE;
    return mask;
}
