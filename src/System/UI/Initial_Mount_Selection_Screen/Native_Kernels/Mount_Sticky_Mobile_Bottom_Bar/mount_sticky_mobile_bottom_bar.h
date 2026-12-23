/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_MOUNT_BAR_H
#define PRA_UI_MOUNT_BAR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_MNT_BAR_H (64.0)
#define PRA_UI_MNT_BTN_MIN (44.0)
#define PRA_UI_MNT_PAD (12.0)

typedef struct PraUiMntBarMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiMntBarMetrics;

PraUiMntBarMetrics pra_ui_mnt_bar_evaluate(double alpha, double beta, double gamma);
double pra_ui_mnt_bar_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_mnt_bar_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_MOUNT_BAR_H */
