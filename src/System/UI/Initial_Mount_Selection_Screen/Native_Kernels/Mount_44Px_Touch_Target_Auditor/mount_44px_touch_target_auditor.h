/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_MOUNT_44_H
#define PRA_UI_MOUNT_44_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_MNT44_MIN (44.0)
#define PRA_UI_MNT44_BP (1024.0)
#define PRA_UI_MNT44_COLS (2.0)

typedef struct PraUiMnt44Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiMnt44Metrics;

PraUiMnt44Metrics pra_ui_mnt_44_evaluate(double alpha, double beta, double gamma);
double pra_ui_mnt_44_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_mnt_44_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_MOUNT_44_H */
