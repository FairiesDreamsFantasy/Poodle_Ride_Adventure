/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "fur_lighting.h"

#include <math.h>

static PraPdlVec3 v_norm(PraPdlVec3 v) {
    double m = sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    if (m < 1e-12) return (PraPdlVec3){0.0, 1.0, 0.0};
    double inv = 1.0 / m;
    return (PraPdlVec3){v.x * inv, v.y * inv, v.z * inv};
}

static double v_dot(PraPdlVec3 a, PraPdlVec3 b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

static double hash_lattice(int32_t x, int32_t y, int32_t z) {
    uint32_t h = (uint32_t)x * 374761393u + (uint32_t)y * 668265263u + (uint32_t)z * 2147483647u;
    h = (h ^ (h >> 13u)) * 1274126177u;
    h ^= (h >> 16u);
    return (double)(h & 0x00FFFFFFu) / (double)0x01000000u;
}

static double fade(double t) {
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

static double value_noise3(double x, double y, double z) {
    double fx = floor(x), fy = floor(y), fz = floor(z);
    int32_t ix = (int32_t)fx, iy = (int32_t)fy, iz = (int32_t)fz;
    double ux = fade(x - fx), uy = fade(y - fy), uz = fade(z - fz);

    double c000 = hash_lattice(ix, iy, iz);
    double c100 = hash_lattice(ix + 1, iy, iz);
    double c010 = hash_lattice(ix, iy + 1, iz);
    double c110 = hash_lattice(ix + 1, iy + 1, iz);
    double c001 = hash_lattice(ix, iy, iz + 1);
    double c101 = hash_lattice(ix + 1, iy, iz + 1);
    double c011 = hash_lattice(ix, iy + 1, iz + 1);
    double c111 = hash_lattice(ix + 1, iy + 1, iz + 1);

    double x00 = c000 + ux * (c100 - c000);
    double x10 = c010 + ux * (c110 - c010);
    double x01 = c001 + ux * (c101 - c001);
    double x11 = c011 + ux * (c111 - c011);
    double y0 = x00 + uy * (x10 - x00);
    double y1 = x01 + uy * (x11 - x01);
    return y0 + uz * (y1 - y0);
}

PraPdlFurShaderSpec pra_pdl_fur_spec_for_poodle(uint32_t crafted_index) {
    switch (crafted_index) {
        case 1u: /* Anninne-Amelia */
            return (PraPdlFurShaderSpec){6.5, 0.22, 0.30, 0.52, -0.06, 0.09, 3.2, 0.34, 0.26};
        case 2u: /* Dymond */
            return (PraPdlFurShaderSpec){8.0, 0.18, 0.38, 0.62, -0.08, 0.10, 2.8, 0.30, 0.28};
        case 3u: /* Abigail */
            return (PraPdlFurShaderSpec){7.4, 0.16, 0.36, 0.58, -0.07, 0.11, 3.0, 0.32, 0.25};
        case 0u: /* Abigay */
        default:
            return (PraPdlFurShaderSpec){9.2, 0.26, 0.42, 0.68, -0.08, 0.12, 3.4, 0.38, 0.24};
    }
}

double pra_pdl_fur_fbm3(double x, double y, double z, uint32_t octaves) {
    double sum = 0.0;
    double amp = 0.5;
    double freq = 1.0;
    uint32_t count = (octaves < 1u) ? 1u : (octaves > 6u ? 6u : octaves);
    for (uint32_t i = 0u; i < count; ++i) {
        sum += amp * (2.0 * value_noise3(x * freq, y * freq, z * freq) - 1.0);
        freq *= 2.03;
        amp *= 0.5;
    }
    return sum;
}

PraPdlVec3 pra_pdl_fur_perturb_normal(
    PraPdlVec3 base_n,
    PraPdlVec3 pos,
    double freq,
    double strength
) {
    double eps = 0.015;
    double f0 = pra_pdl_fur_fbm3(pos.x * freq, pos.y * freq, pos.z * freq, 3u);
    double gx = (pra_pdl_fur_fbm3((pos.x + eps) * freq, pos.y * freq, pos.z * freq, 3u) - f0) / eps;
    double gy = (pra_pdl_fur_fbm3(pos.x * freq, (pos.y + eps) * freq, pos.z * freq, 3u) - f0) / eps;
    double gz = (pra_pdl_fur_fbm3(pos.x * freq, pos.y * freq, (pos.z + eps) * freq, 3u) - f0) / eps;
    PraPdlVec3 n = v_norm(base_n);
    PraPdlVec3 perturbed = {n.x - strength * gx, n.y - strength * gy, n.z - strength * gz};
    return v_norm(perturbed);
}

double pra_pdl_fur_kajiya_kay_lobe(
    PraPdlVec3 shifted_tangent,
    PraPdlVec3 half_vec,
    double roughness
) {
    PraPdlVec3 t = v_norm(shifted_tangent);
    PraPdlVec3 h = v_norm(half_vec);
    double tdoth = fmax(-1.0, fmin(1.0, v_dot(t, h)));
    double sin_th = sqrt(fmax(0.0, 1.0 - tdoth * tdoth));
    double r = fmax(0.05, fmin(1.0, roughness));
    double exp_p = 2.0 / (r * r) - 2.0;
    return pow(sin_th, fmax(1.0, exp_p));
}

PraPdlFurSample pra_pdl_fur_evaluate(
    const PraPdlFurShaderSpec *spec,
    PraPdlVec3 pos,
    PraPdlVec3 normal,
    PraPdlVec3 tangent,
    PraPdlVec3 view_dir,
    PraPdlVec3 light_dir
) {
    PraPdlFurShaderSpec s = spec ? *spec : pra_pdl_fur_spec_for_poodle(0u);
    PraPdlVec3 n = pra_pdl_fur_perturb_normal(normal, pos, s.curl_freq, s.bump_strength);
    PraPdlVec3 l = v_norm(light_dir);
    PraPdlVec3 v = v_norm(view_dir);
    PraPdlVec3 h = v_norm((PraPdlVec3){l.x + v.x, l.y + v.y, l.z + v.z});

    double ndotl = v_dot(n, l);
    double wrap = fmax(0.0, fmin(0.8, s.diffuse_wrap));
    double diffuse = fmax(0.0, (ndotl + wrap) / (1.0 + wrap));

    PraPdlVec3 t1 = {tangent.x + s.primary_shift * n.x, tangent.y + s.primary_shift * n.y, tangent.z + s.primary_shift * n.z};
    PraPdlVec3 t2 = {tangent.x + s.secondary_shift * n.x, tangent.y + s.secondary_shift * n.y, tangent.z + s.secondary_shift * n.z};
    double spec1 = 0.28 * pra_pdl_fur_kajiya_kay_lobe(t1, h, s.primary_roughness) * fmax(0.15, diffuse);
    double spec2 = 0.14 * pra_pdl_fur_kajiya_kay_lobe(t2, h, s.secondary_roughness) * fmax(0.15, diffuse);

    double ndotv = fmax(0.0, fmin(1.0, v_dot(n, v)));
    double rim = s.rim_gain * pow(1.0 - ndotv, s.rim_power);

    PraPdlFurSample out;
    out.diffuse = diffuse;
    out.primary_spec = spec1;
    out.secondary_spec = spec2;
    out.rim_term = rim;
    out.total_intensity = diffuse + spec1 + spec2 + rim;
    out.perturbed_normal = n;
    return out;
}
