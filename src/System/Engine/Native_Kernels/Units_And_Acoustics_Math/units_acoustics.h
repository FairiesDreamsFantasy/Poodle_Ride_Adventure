/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Exact SI/Imperial Units & Room Cavity Acoustics Math Kernel (C11 Header)
 */
#ifndef PRA_ENGINE_UNITS_AND_ACOUSTICS_MATH_H
#define PRA_ENGINE_UNITS_AND_ACOUSTICS_MATH_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_EXACT_FT_TO_M 0.3048
#define PRA_EXACT_LB_TO_KG 0.45359237
#define PRA_KELVIN_OFFSET 273.15
#define PRA_STD_ATM_PA 101325.0

typedef struct pra_room_geometry {
    double length_ft;
    double width_ft;
    double height_ft;
    double volume_m3;
    double surface_area_m2;
    double mean_free_path_m;
    double axial_mode_x_hz;
    double axial_mode_y_hz;
    double axial_mode_z_hz;
    double schroeder_freq_hz;
} pra_room_geometry_t;

double pra_ft_to_m(double ft);
double pra_m_to_ft(double m);
double pra_ft2_to_m2(double ft2);
double pra_ft3_to_m3(double ft3);
double pra_fps_to_mps(double fps);
double pra_fps_to_mph(double fps);
double pra_lb_to_kg(double lb);
double pra_kg_to_lb(double kg);
double pra_f_to_c(double temp_f);
double pra_c_to_f(double temp_c);
double pra_c_to_k(double temp_c);

double pra_speed_of_sound_mps(double temp_c, double rel_humidity_0_to_1);
double pra_air_density_kg_m3(double temp_c, double pressure_pa);
double pra_hz_to_midi(double hz);
double pra_midi_to_hz(double midi);
double pra_ratio_to_cents(double ratio);

int32_t pra_bearing_to_8way_index(double degrees_cw_from_north);
double pra_normalize_degrees_360(double deg);
double pra_shortest_angle_delta_deg(double from_deg, double to_deg);

int pra_compute_room_geometry(double length_ft, double width_ft, double height_ft,
                              double temp_c, double rt60_sec, pra_room_geometry_t *out_geom);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_UNITS_AND_ACOUSTICS_MATH_H */
