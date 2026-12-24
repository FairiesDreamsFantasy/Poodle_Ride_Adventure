/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PAB_VOXEL_BOUNDS_H
#define PRA_PAB_VOXEL_BOUNDS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PAB_BODY_HEIGHT_FT 4.0
#define PRA_PAB_HAT_CENTER_Y_FT 4.2
#define PRA_PAB_HAT_HEIGHT_FT 0.5
#define PRA_PAB_HAT_BRIM_RADIUS_FT 1.2
#define PRA_PAB_SKIN_COLOR_RGB 0x8D5524U

typedef struct PraPabBoundsReport {
    double total_height_ft;
    double max_brim_diameter_ft;
    double total_volume_ft3;
    double center_of_mass_y_ft;
    bool fits_under_lintel;
} PraPabBoundsReport;

PraPabBoundsReport pra_pab_voxel_compute_bounds(double uniform_scale, double lintel_height_ft);

bool pra_pab_voxel_verify_constants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PAB_VOXEL_BOUNDS_H */
