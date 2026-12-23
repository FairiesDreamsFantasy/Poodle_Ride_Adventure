/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_MOUNT_RST_H
#define PRA_UI_MOUNT_RST_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_MRST_CRAFT (4.0)
#define PRA_UI_MRST_TOT (16.0)
#define PRA_UI_MRST_ISO (1.0)

typedef struct PraUiMntRstMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiMntRstMetrics;

PraUiMntRstMetrics pra_ui_mnt_rst_evaluate(double alpha, double beta, double gamma);
double pra_ui_mnt_rst_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_mnt_rst_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_MOUNT_RST_H */
