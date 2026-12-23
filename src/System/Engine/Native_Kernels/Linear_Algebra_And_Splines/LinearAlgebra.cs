// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Linear Algebra, Quaternions, Raycasts & Splines Kernel (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.Engine.NativeKernels.LinearAlgebraAndSplines
{
    public readonly record struct Vec2(double X, double Y);
    public readonly record struct Vec3(double X, double Y, double Z)
    {
        public static Vec3 operator +(Vec3 a, Vec3 b) => new(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
        public static Vec3 operator -(Vec3 a, Vec3 b) => new(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
        public static Vec3 operator *(Vec3 a, double s) => new(a.X * s, a.Y * s, a.Z * s);
        public double Dot(Vec3 o) => X * o.X + Y * o.Y + Z * o.Z;
        public Vec3 Cross(Vec3 o) => new(Y * o.Z - Z * o.Y, Z * o.X - X * o.Z, X * o.Y - Y * o.X);
        public double Length() => Math.Sqrt(Dot(this));
        public Vec3 Normalize() { double l = Length(); return l > 1e-12 ? this * (1.0 / l) : new(0, 0, 0); }
    }

    public readonly record struct Quat(double W, double X, double Y, double Z)
    {
        public static Quat Identity => new(1, 0, 0, 0);
        public Quat Normalize()
        {
            double n = Math.Sqrt(W * W + X * X + Y * Y + Z * Z);
            return n > 1e-12 ? new(W / n, X / n, Y / n, Z / n) : Identity;
        }
        public static Quat FromAxisAngle(Vec3 axis, double angleRad)
        {
            var a = axis.Normalize();
            double h = angleRad * 0.5, s = Math.Sin(h);
            return new Quat(Math.Cos(h), a.X * s, a.Y * s, a.Z * s).Normalize();
        }
        public Vec3 Rotate(Vec3 v)
        {
            var u = Normalize();
            var qv = new Vec3(u.X, u.Y, u.Z);
            var t = qv.Cross(v) * 2.0;
            return v + t * u.W + qv.Cross(t);
        }
        public static Quat Slerp(Quat a, Quat b, double t)
        {
            var qa = a.Normalize();
            var qb = b.Normalize();
            double u = Math.Clamp(t, 0.0, 1.0);
            double d = qa.W * qb.W + qa.X * qb.X + qa.Y * qb.Y + qa.Z * qb.Z;
            if (d < 0.0) { d = -d; qb = new(-qb.W, -qb.X, -qb.Y, -qb.Z); }
            if (d > 0.9995)
                return new Quat(qa.W + u * (qb.W - qa.W), qa.X + u * (qb.X - qa.X),
                                qa.Y + u * (qb.Y - qa.Y), qa.Z + u * (qb.Z - qa.Z)).Normalize();
            double theta = Math.Acos(Math.Clamp(d, -1.0, 1.0));
            double st = Math.Sin(theta);
            double wa = Math.Sin((1.0 - u) * theta) / st, wb = Math.Sin(u * theta) / st;
            return new Quat(wa * qa.W + wb * qb.W, wa * qa.X + wb * qb.X, wa * qa.Y + wb * qb.Y, wa * qa.Z + wb * qb.Z);
        }
    }

    public static class SplinesAndRays
    {
        public static bool PointInPolygonWinding(Vec2 p, IReadOnlyList<Vec2> verts)
        {
            if (verts.Count < 3) return false;
            int wn = 0;
            for (int i = 0; i < verts.Count; i++)
            {
                var a = verts[i];
                var b = verts[(i + 1) % verts.Count];
                double side = (b.X - a.X) * (p.Y - a.Y) - (p.X - a.X) * (b.Y - a.Y);
                if (a.Y <= p.Y) { if (b.Y > p.Y && side > 0) wn++; }
                else { if (b.Y <= p.Y && side < 0) wn--; }
            }
            return wn != 0;
        }

        public static Vec3 BezierCubicEval(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, double t)
        {
            double u = Math.Clamp(t, 0.0, 1.0), iu = 1.0 - u;
            return p0 * (iu * iu * iu) + p1 * (3 * iu * iu * u) + p2 * (3 * iu * u * u) + p3 * (u * u * u);
        }

        public static Vec3 CatmullRomEval(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, double t)
        {
            double u = Math.Clamp(t, 0.0, 1.0), u2 = u * u, u3 = u2 * u;
            return ((p1 * 2.0) + (p2 - p0) * u
                  + (p0 * 2.0 - p1 * 5.0 + p2 * 4.0 - p3) * u2
                  + (p1 * 3.0 - p0 - p2 * 3.0 + p3) * u3) * 0.5;
        }

        public static double? RaySphereIntersect(Vec3 origin, Vec3 dir, Vec3 center, double radius)
        {
            if (radius <= 0.0) return null;
            var oc = origin - center;
            double a = dir.Dot(dir);
            if (a < 1e-12) return null;
            double b = 2.0 * oc.Dot(dir), c = oc.Dot(oc) - radius * radius;
            double disc = b * b - 4.0 * a * c;
            if (disc < 0.0) return null;
            double s = Math.Sqrt(disc);
            double t0 = (-b - s) / (2.0 * a), t1 = (-b + s) / (2.0 * a);
            double t = t0 >= 0.0 ? t0 : t1;
            return t >= 0.0 ? t : null;
        }
    }
}
