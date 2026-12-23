/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_PAW_DISPLACEMENT_H
#define PRA_PDL_PAW_DISPLACEMENT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_PAW_ANNINNE_PAD_RGB  0xB83A14u

typedef enum PraPdlGroundClass {
    PRA_PDL_GND_STONE_RIGID = 0,
    PRA_PDL_GND_HARDWOOD = 1,
    PRA_PDL_GND_TURF = 2,
    PRA_PDL_GND_PACKED_DIRT = 3,
    PRA_PDL_GND_SAND_MULCH = 4,
    PRA_PDL_GND_MUD = 5,
    PRA_PDL_GND_SNOW = 6,
    PRA_PDL_GND_SHALLOW_WATER = 7
} PraPdlGroundClass;

typedef struct PraPdlBekkerSoilParams {
    PraPdlGroundClass ground_class;
    double k_c_kpa_per_mn;
    double k_phi_kpa_per_mn1;
    double exponent_n;
    double retention_alpha;
    bool splashes;
} PraPdlBekkerSoilParams;

typedef struct PraPdlPawImpression {
    PraPdlGroundClass ground_class;
    double sinkage_mm;
    double contact_pressure_kpa;
    double pad_roundness;
    uint32_t pad_hex_rgb;
    double scatter_velocity_mps;
    bool stamped;
} PraPdlPawImpression;

PraPdlBekkerSoilParams pra_pdl_paw_get_soil(PraPdlGroundClass gc);
PraPdlPawImpression pra_pdl_paw_compute_impression(
    PraPdlGroundClass gc,
    double normal_force_n,
    double paw_width_m,
    bool is_anninne_amelia,
    bool pause_or_exit_guard
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_PAW_DISPLACEMENT_H */
