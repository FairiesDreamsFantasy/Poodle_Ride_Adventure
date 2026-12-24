// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.render3d;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public final class PoodleSpherical3D {
    public enum PartKind {
        TORSO, CRANIUM, POMPOM, PAW, TAIL_45, DRY_NOSE, CHARM
    }

    public record Vec3(double x, double y, double z) {
        public double dot(Vec3 o) { return x * o.x + y * o.y + z * o.z; }
        public Vec3 normalized() {
            double l2 = dot(this);
            if (l2 <= 1e-18) return new Vec3(0.0, 1.0, 0.0);
            double inv = 1.0 / Math.sqrt(l2);
            return new Vec3(x * inv, y * inv, z * inv);
        }
    }

    public record SphereNode(PartKind kind, Vec3 localCenter, Vec3 radii, double r, double g, double b, double roughness) {}

    public record ProjectedSphere(PartKind kind, double screenX, double screenY, double rx, double ry, double depth, double spec) {}

    public static Vec3 rotateYawPitch(Vec3 v, double yawRad, double pitchRad) {
        double cy = Math.cos(yawRad), sy = Math.sin(yawRad);
        double cp = Math.cos(pitchRad), sp = Math.sin(pitchRad);
        double x1 = v.x * cy + v.z * sy;
        double z1 = -v.x * sy + v.z * cy;
        return new Vec3(x1, v.y * cp - z1 * sp, v.y * sp + z1 * cp);
    }

    public static double ggxNdf(double ndh, double roughness) {
        double n = Math.max(0.0, Math.min(1.0, ndh));
        double r = Math.max(0.04, roughness);
        double a = r * r;
        double a2 = a * a;
        double d = (n * n) * (a2 - 1.0) + 1.0;
        return a2 / (Math.PI * d * d + 1e-12);
    }

    public static List<ProjectedSphere> projectAndSort(
        List<SphereNode> nodes,
        Vec3 camPos,
        double yawRad,
        double pitchRad,
        double focalPx,
        double vw,
        double vh,
        double poodleYOffset,
        Vec3 sunDirUnit
    ) {
        Vec3 sun = sunDirUnit.normalized();
        List<ProjectedSphere> out = new ArrayList<>(nodes.size());
        for (SphereNode n : nodes) {
            Vec3 wp = new Vec3(n.localCenter.x, n.localCenter.y + poodleYOffset, n.localCenter.z);
            Vec3 d = new Vec3(wp.x - camPos.x, wp.y - camPos.y, wp.z - camPos.z);
            Vec3 vp = rotateYawPitch(d, -yawRad, -pitchRad);
            if (vp.z <= 0.25) continue;
            double invZ = Math.max(1.0, focalPx) / vp.z;
            Vec3 viewDir = new Vec3(-d.x, -d.y, -d.z).normalized();
            Vec3 normal = new Vec3(0.25 * viewDir.x + 0.5 * sun.x, 0.85, 0.25 * viewDir.z + 0.5 * sun.z).normalized();
            Vec3 half = new Vec3(viewDir.x + sun.x, viewDir.y + sun.y, viewDir.z + sun.z).normalized();
            double spec = ggxNdf(normal.dot(half), n.roughness);
            if (n.kind == PartKind.DRY_NOSE) spec *= 1.35;
            out.add(new ProjectedSphere(
                n.kind,
                vw * 0.5 + vp.x * invZ,
                vh * 0.5 - vp.y * invZ,
                Math.abs(n.radii.x * invZ),
                Math.abs(n.radii.y * invZ),
                vp.z,
                spec / (1.0 + 0.25 * spec)
            ));
        }
        out.sort(Comparator.comparingDouble(ProjectedSphere::depth).reversed());
        return out;
    }
}
