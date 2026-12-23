/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_BABYLONIAN_ISOLATION_H
#define PRA_PDL_BABYLONIAN_ISOLATION_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_BAB_FLAG_OK                      0u
#define PRA_PDL_BAB_FLAG_FORBID_STEP16           (1u << 0)
#define PRA_PDL_BAB_FLAG_FORBID_GALLOP_123       (1u << 1)
#define PRA_PDL_BAB_FLAG_FORBID_ELEGANT_BARK     (1u << 2)
#define PRA_PDL_BAB_FLAG_FORBID_CRAFTED_JUMP     (1u << 3)
#define PRA_PDL_BAB_FLAG_FORBID_DRY_NOSE         (1u << 4)
#define PRA_PDL_BAB_FLAG_FORBID_HEAD_STABILITY   (1u << 5)

typedef enum PraPdlBabylonianSubject {
    PRA_PDL_BAB_NONE = 0,
    PRA_PDL_BAB_OLGA_OLIVIA = 1,
    PRA_PDL_BAB_CHLOE = 2
} PraPdlBabylonianSubject;

typedef struct PraPdlBabylonianSandboxState {
    PraPdlBabylonianSubject subject;
    uint32_t rng_state;
    double superficial_dx;
    double superficial_dy;
    double noise_petting_sample;
    double chaotic_bark_hz;
    bool uses_step_16;
    bool uses_gallop_123;
    bool uses_elegant_bark;
    bool uses_crafted_jump;
    bool warm_and_dry_nose;
} PraPdlBabylonianSandboxState;

void pra_pdl_babylon_init(PraPdlBabylonianSandboxState *st, PraPdlBabylonianSubject subject, uint32_t seed);
uint32_t pra_pdl_babylon_xorshift32(uint32_t *state);
void pra_pdl_babylon_step_chaotic(PraPdlBabylonianSandboxState *st, double dt_ms);
uint32_t pra_pdl_babylon_audit_quarantine(const PraPdlBabylonianSandboxState *st);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_BABYLONIAN_ISOLATION_H */
