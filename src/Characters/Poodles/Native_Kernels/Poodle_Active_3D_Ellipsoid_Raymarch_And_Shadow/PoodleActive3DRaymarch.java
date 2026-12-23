// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.active3d;

public final class PoodleActive3DRaymarch {
    public static final double ANNINNE_TAIL_RAD = 0.7853981633974483;

    public record SdfVec3(double x, double y, double z) {}

    public record AnatomyAssembly(
        double torsoRx, double torsoRy, double torsoRz,
        double headR, double muzzleLen, double tailAngleRad,
        double poodleYOffset, double riderLeanYOffset, double blendK
    ) {}

    private PoodleActive3DRaymarch() {}

    public static double smoothMin(double a, double b, double k) {
        double kk = Math.max(1e-5, k);
        double h = Math.max(kk - Math.abs(a - b), 0.0) / kk;
        return Math.min(a, b) - h * h * kk * 0.25;
    }

    public static double sdEllipsoid(SdfVec3 p, SdfVec3 r) {
        double rx = Math.max(1e-4, r.x), ry = Math.max(1e-4, r.y), rz = Math.max(1e-4, r.z);
        double k0 = Math.sqrt(Math.pow(p.x / rx, 2) + Math.pow(p.y / ry, 2) + Math.pow(p.z / rz, 2));
        double k1 = Math.sqrt(Math.pow(p.x / (rx * rx), 2) + Math.pow(p.y / (ry * ry), 2) + Math.pow(p.z / (rz * rz), 2));
        if (k0 < 1e-12) return -Math.min(rx, Math.min(ry, rz));
        return k0 * (k0 - 1.0) / Math.max(1e-12, k1);
    }

    public static double sdAnatomy(SdfVec3 p, AnatomyAssembly a) {
        double dTorso = sdEllipsoid(new SdfVec3(p.x, p.y - a.poodleYOffset, p.z), new SdfVec3(a.torsoRx, a.torsoRy, a.torsoRz));
        double dHead = sdEllipsoid(new SdfVec3(p.x - a.torsoRx * 0.85, p.y - (a.poodleYOffset + a.torsoRy * 1.15), p.z), new SdfVec3(a.headR, a.headR * 1.06, a.headR * 0.94));
        double dMuz = sdEllipsoid(new SdfVec3(p.x - (a.torsoRx * 0.85 + a.headR + a.muzzleLen * 0.45), p.y - (a.poodleYOffset + a.torsoRy * 1.05), p.z), new SdfVec3(a.muzzleLen * 0.65, a.headR * 0.46, a.headR * 0.42));
        double tx = -a.torsoRx * 0.95 - 0.14 * Math.cos(a.tailAngleRad);
        double ty = a.poodleYOffset + a.torsoRy * 0.45 + 0.14 * Math.sin(a.tailAngleRad);
        double dTail = sdEllipsoid(new SdfVec3(p.x - tx, p.y - ty, p.z), new SdfVec3(0.11, 0.11, 0.11));
        return smoothMin(smoothMin(smoothMin(dTorso, dHead, a.blendK), dMuz, a.blendK * 0.6), dTail, a.blendK * 0.5);
    }
}
