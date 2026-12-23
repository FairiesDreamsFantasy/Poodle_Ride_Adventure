/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_MOUNT_AUD_H
#define PRA_UI_MOUNT_AUD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_MAUD_SR (48000.0)
#define PRA_UI_MAUD_MS (20.0)
#define PRA_UI_MAUD_SAFE (1.0)

typedef struct PraUiMntAudMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiMntAudMetrics;

PraUiMntAudMetrics pra_ui_mnt_aud_evaluate(double alpha, double beta, double gamma);
double pra_ui_mnt_aud_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_mnt_aud_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_MOUNT_AUD_H */
