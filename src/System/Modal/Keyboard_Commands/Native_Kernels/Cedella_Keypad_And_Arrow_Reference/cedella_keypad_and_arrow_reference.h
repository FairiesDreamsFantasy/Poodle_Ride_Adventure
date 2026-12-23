/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MOD_KBD_CMD_H
#define PRA_MOD_KBD_CMD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MOD_KBD_CEDELLA_DPS (180.0)
#define PRA_MOD_KBD_SNAP_DEG (45.0)
#define PRA_MOD_KBD_NUM_KEYS (8.0)

typedef struct PraModKbdMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraModKbdMetrics;

PraModKbdMetrics pra_mod_kbd_evaluate(double alpha, double beta, double gamma);
double pra_mod_kbd_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mod_kbd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MOD_KBD_CMD_H */
