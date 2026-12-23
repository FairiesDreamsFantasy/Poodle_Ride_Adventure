// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (Java 17)

package com.poodlerideadventure.system.engine.nativekernels.linalg;

public final class LinearAlgebra {
    public record Vec2(double x, double y) {}
    public record Vec3(double x, double y, double z) {
        public Vec3 add(Vec3 o) { return new Vec3(x + o.x, y + o.y, z + o.z); }
        public Vec3 sub(Vec3 o) { return new Vec3(x - o.x, y - o.y, z - o.z); }
        public Vec3 scale(double s) { return new Vec3(x * s, y * s, z * s); }
        public double dot(Vec3 o) { return x * o.x + y * o.y + z * o.z; }
        public Vec3 cross(Vec3 o) { return new Vec3(y * o.z - z * o.y, z * o.x - x * o.z, x * o.y - y * o.x); }
        public Vec3 normalize() { double l = Math.sqrt(dot(this)); return l > 1e-12 ? scale(1.0 / l) : new Vec3(0, 0, 0); }
    }
    public record Quat(double w, double x, double y, double z) {
        public Quat normalize() {
            double n = Math.sqrt(w * w + x * x + y * y + z * z);
            return n > 1e-12 ? new Quat(w / n, x / n, y / n, z / n) : new Quat(1, 0, 0, 0);
        }
        public static Quat fromAxisAngle(Vec3 axis, double angleRad) {
            Vec3 a = axis.normalize();
            double h = angleRad * 0.5, s = Math.sin(h);
            return new Quat(Math.cos(h), a.x() * s, a.y() * s, a.z() * s).normalize();
        }
        public Vec3 rotate(Vec3 v) {
            Quat u = normalize();
            Vec3 qv = new Vec3(u.x(), u.y(), u.z());
            Vec3 t = qv.cross(v).scale(2.0);
            return v.add(t.scale(u.w())).add(qv.cross(t));
        }
    }

    public static Vec3 bezierCubicEval(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, double t) {
        double u = Math.max(0.0, Math.min(1.0, t)), iu = 1.0 - u;
        return p0.scale(iu * iu * iu).add(p1.scale(3 * iu * iu * u))
                 .add(p2.scale(3 * iu * u * u)).add(p3.scale(u * u * u));
    }

    public static boolean pointInPolygonWinding(Vec2 p, Vec2[] verts) {
        if (verts == null || verts.length < 3) return false;
        int wn = 0;
        for (int i = 0; i < verts.length; i++) {
            Vec2 a = verts[i], b = verts[(i + 1) % verts.length];
            double side = (b.x() - a.x()) * (p.y() - a.y()) - (p.x() - a.x()) * (b.y() - a.y());
            if (a.y() <= p.y()) { if (b.y() > p.y() && side > 0) wn++; }
            else if (b.y() <= p.y() && side < 0) wn--;
        }
        return wn != 0;
    }
}
