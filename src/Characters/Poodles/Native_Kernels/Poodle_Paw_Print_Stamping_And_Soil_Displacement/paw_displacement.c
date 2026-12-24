/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "paw_displacement.h"

#include <math.h>

static const PraPdlBekkerSoilParams kSoilTable[8] = {
    {PRA_PDL_GND_STONE_RIGID,   1800.0, 24000.0, 1.00, 0.00, false},
    {PRA_PDL_GND_HARDWOOD,      1200.0, 16000.0, 1.00, 0.02, false},
    {PRA_PDL_GND_TURF,            35.0,   720.0, 0.85, 0.35, false},
    {PRA_PDL_GND_PACKED_DIRT,     28.0,   540.0, 0.82, 0.55, false},
    {PRA_PDL_GND_SAND_MULCH,       6.4,   180.0, 1.10, 0.82, false},
    {PRA_PDL_GND_MUD,              4.2,    68.0, 0.68, 0.94, true},
    {PRA_PDL_GND_SNOW,             5.1,   115.0, 1.25, 0.90, false},
    {PRA_PDL_GND_SHALLOW_WATER,    1.2,    24.0, 0.55, 0.05, true}
};

PraPdlBekkerSoilParams pra_pdl_paw_get_soil(PraPdlGroundClass gc) {
    uint32_t idx = (uint32_t)gc;
    if (idx >= 8u) idx = 0u;
    return kSoilTable[idx];
}

PraPdlPawImpression pra_pdl_paw_compute_impression(
    PraPdlGroundClass gc,
    double normal_force_n,
    double paw_width_m,
    bool is_anninne_amelia,
    bool pause_or_exit_guard
) {
    PraPdlPawImpression imp = {gc, 0.0, 0.0, 0.72, 0x2B2420u, 0.0, false};
    if (is_anninne_amelia) {
        imp.pad_roundness = 0.94;
        imp.pad_hex_rgb = PRA_PDL_PAW_ANNINNE_PAD_RGB;
    }
    if (pause_or_exit_guard || normal_force_n <= 0.0) {
        return imp;
    }

    PraPdlBekkerSoilParams soil = pra_pdl_paw_get_soil(gc);
    double b = fmax(0.025, fmin(0.14, paw_width_m));
    double area = b * b * 1.12;
    double pressure_kpa = (normal_force_n / area) * 0.001;
    double mod_eq = fmax(1.0, (soil.k_c_kpa_per_mn / b) + soil.k_phi_kpa_per_mn1);
    double z_m = pow(fmax(0.0, pressure_kpa / mod_eq), 1.0 / fmax(0.35, soil.exponent_n));
    double sinkage_mm = fmin(34.0, z_m * 1000.0);

    imp.sinkage_mm = sinkage_mm * (0.25 + 0.75 * soil.retention_alpha);
    imp.contact_pressure_kpa = pressure_kpa;
    imp.scatter_velocity_mps = soil.splashes
        ? fmin(3.8, 0.14 * sqrt(fmax(0.0, normal_force_n)))
        : soil.retention_alpha * fmin(2.2, 0.06 * sqrt(fmax(0.0, normal_force_n)));
    imp.stamped = (imp.sinkage_mm > 0.15) || soil.splashes;
    return imp;
}
