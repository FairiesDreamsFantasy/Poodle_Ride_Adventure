// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.shading;

public final class PoodleFurLighting {
    public record Vec3(double x, double y, double z) {}

    public record FurShaderSpec(
        double curlFreq, double bumpStrength, double primaryRoughness, double secondaryRoughness,
        double primaryShift, double secondaryShift, double rimPower, double rimGain, double diffuseWrap
    ) {}

    public record FurSample(
        double diffuse, double primarySpec, double secondarySpec, double rimTerm,
        double totalIntensity, Vec3 perturbedNormal
    ) {}

    private PoodleFurLighting() {}

    public static FurShaderSpec specForPoodle(int index) {
        return switch (index) {
            case 1 -> new FurShaderSpec(6.5, 0.22, 0.30, 0.52, -0.06, 0.09, 3.2, 0.34, 0.26);
            case 2 -> new FurShaderSpec(8.0, 0.18, 0.38, 0.62, -0.08, 0.10, 2.8, 0.30, 0.28);
            case 3 -> new FurShaderSpec(7.4, 0.16, 0.36, 0.58, -0.07, 0.11, 3.0, 0.32, 0.25);
            default -> new FurShaderSpec(9.2, 0.26, 0.42, 0.68, -0.08, 0.12, 3.4, 0.38, 0.24);
        };
    }

    private static Vec3 norm(Vec3 v) {
        double m = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
        return m < 1e-12 ? new Vec3(0, 1, 0) : new Vec3(v.x / m, v.y / m, v.z / m);
    }

    private static double dot(Vec3 a, Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }

    private static double hashLattice(int x, int y, int z) {
        int h = x * 374761393 + y * 668265263 + z * 2147483647;
        h = (h ^ (h >>> 13)) * 1274126177;
        h ^= (h >>> 16);
        return (h & 0x00FFFFFF) / 16777216.0;
    }

    private static double fade(double t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

    private static double valueNoise3(double x, double y, double z) {
        double fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
        int ix = (int) fx, iy = (int) fy, iz = (int) fz;
        double ux = fade(x - fx), uy = fade(y - fy), uz = fade(z - fz);
        double x00 = hashLattice(ix, iy, iz) + ux * (hashLattice(ix + 1, iy, iz) - hashLattice(ix, iy, iz));
        double x10 = hashLattice(ix, iy + 1, iz) + ux * (hashLattice(ix + 1, iy + 1, iz) - hashLattice(ix, iy + 1, iz));
        double x01 = hashLattice(ix, iy, iz + 1) + ux * (hashLattice(ix + 1, iy, iz + 1) - hashLattice(ix, iy, iz + 1));
        double x11 = hashLattice(ix, iy + 1, iz + 1) + ux * (hashLattice(ix + 1, iy + 1, iz + 1) - hashLattice(ix, iy + 1, iz + 1));
        return (x00 + uy * (x10 - x00)) + uz * ((x01 + uy * (x11 - x01)) - (x00 + uy * (x10 - x00)));
    }

    public static double fbm3(double x, double y, double z, int octaves) {
        double sum = 0.0, amp = 0.5, freq = 1.0;
        for (int i = 0; i < Math.max(1, Math.min(6, octaves)); i++) {
            sum += amp * (2.0 * valueNoise3(x * freq, y * freq, z * freq) - 1.0);
            freq *= 2.03;
            amp *= 0.5;
        }
        return sum;
    }

    public static FurSample evaluate(FurShaderSpec spec, Vec3 pos, Vec3 normal, Vec3 tangent, Vec3 viewDir, Vec3 lightDir) {
        double eps = 0.015;
        double f0 = fbm3(pos.x * spec.curlFreq, pos.y * spec.curlFreq, pos.z * spec.curlFreq, 3);
        double gx = (fbm3((pos.x + eps) * spec.curlFreq, pos.y * spec.curlFreq, pos.z * spec.curlFreq, 3) - f0) / eps;
        double gy = (fbm3(pos.x * spec.curlFreq, (pos.y + eps) * spec.curlFreq, pos.z * spec.curlFreq, 3) - f0) / eps;
        double gz = (fbm3(pos.x * spec.curlFreq, pos.y * spec.curlFreq, (pos.z + eps) * spec.curlFreq, 3) - f0) / eps;
        Vec3 bn = norm(normal);
        Vec3 n = norm(new Vec3(bn.x - spec.bumpStrength * gx, bn.y - spec.bumpStrength * gy, bn.z - spec.bumpStrength * gz));
        Vec3 l = norm(lightDir), v = norm(viewDir), h = norm(new Vec3(l.x + v.x, l.y + v.y, l.z + v.z));
        double wrap = Math.max(0.0, Math.min(0.8, spec.diffuseWrap));
        double diffuse = Math.max(0.0, (dot(n, l) + wrap) / (1.0 + wrap));
        Vec3 t1 = norm(new Vec3(tangent.x + spec.primaryShift * n.x, tangent.y + spec.primaryShift * n.y, tangent.z + spec.primaryShift * n.z));
        Vec3 t2 = norm(new Vec3(tangent.x + spec.secondaryShift * n.x, tangent.y + spec.secondaryShift * n.y, tangent.z + spec.secondaryShift * n.z));
        double r1 = Math.max(0.05, Math.min(1.0, spec.primaryRoughness));
        double r2 = Math.max(0.05, Math.min(1.0, spec.secondaryRoughness));
        double s1 = 0.28 * Math.pow(Math.sqrt(Math.max(0.0, 1.0 - Math.pow(Math.max(-1, Math.min(1, dot(t1, h))), 2))), Math.max(1.0, 2.0 / (r1 * r1) - 2.0)) * Math.max(0.15, diffuse);
        double s2 = 0.14 * Math.pow(Math.sqrt(Math.max(0.0, 1.0 - Math.pow(Math.max(-1, Math.min(1, dot(t2, h))), 2))), Math.max(1.0, 2.0 / (r2 * r2) - 2.0)) * Math.max(0.15, diffuse);
        double rim = spec.rimGain * Math.pow(1.0 - Math.max(0.0, Math.min(1.0, dot(n, v))), spec.rimPower);
        return new FurSample(diffuse, s1, s2, rim, diffuse + s1 + s2 + rim, n);
    }
}
