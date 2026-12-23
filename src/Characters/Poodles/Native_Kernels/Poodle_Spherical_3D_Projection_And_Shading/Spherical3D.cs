// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Characters.Poodles.Render3D
{
    public enum PartKind
    {
        Torso = 0,
        Cranium = 1,
        PomPom = 2,
        Paw = 3,
        Tail45 = 4,
        DryNose = 5,
        Charm = 6
    }

    public readonly record struct Vec3(double X, double Y, double Z)
    {
        public double Dot(Vec3 o) => X * o.X + Y * o.Y + Z * o.Z;

        public Vec3 Normalized()
        {
            double l2 = X * X + Y * Y + Z * Z;
            if (l2 <= 1e-18) return new(0.0, 1.0, 0.0);
            double inv = 1.0 / Math.Sqrt(l2);
            return new(X * inv, Y * inv, Z * inv);
        }
    }

    public readonly record struct SphereNode(
        PartKind Kind,
        Vec3 LocalCenter,
        Vec3 Radii,
        double R,
        double G,
        double B,
        double Roughness);

    public readonly record struct ProjectedPrimitive(
        PartKind Kind,
        double ScreenX,
        double ScreenY,
        double Rx,
        double Ry,
        double Depth,
        double ShadedR,
        double ShadedG,
        double ShadedB,
        double Specular);

    public static class Spherical3DProjector
    {
        public static Vec3 RotateYawPitch(Vec3 v, double yawRad, double pitchRad)
        {
            double cy = Math.Cos(yawRad);
            double sy = Math.Sin(yawRad);
            double cp = Math.Cos(pitchRad);
            double sp = Math.Sin(pitchRad);
            double x1 = v.X * cy + v.Z * sy;
            double z1 = -v.X * sy + v.Z * cy;
            return new(x1, v.Y * cp - z1 * sp, v.Y * sp + z1 * cp);
        }

        public static double GgxNdf(double ndh, double roughness)
        {
            double n = Math.Clamp(ndh, 0.0, 1.0);
            double r = Math.Max(roughness, 0.04);
            double a = r * r;
            double a2 = a * a;
            double d = (n * n) * (a2 - 1.0) + 1.0;
            return a2 / (Math.PI * d * d + 1e-12);
        }

        public static List<ProjectedPrimitive> ProjectAndSort(
            IReadOnlyList<SphereNode> nodes,
            Vec3 camPos,
            double yawRad,
            double pitchRad,
            double focalPx,
            double vw,
            double vh,
            double poodleYOffset,
            double riderLeanYOffset,
            Vec3 sunDirUnit)
        {
            _ = riderLeanYOffset;
            Vec3 sun = sunDirUnit.Normalized();
            var result = new List<ProjectedPrimitive>(nodes.Count);

            foreach (var n in nodes)
            {
                var wp = new Vec3(n.LocalCenter.X, n.LocalCenter.Y + poodleYOffset, n.LocalCenter.Z);
                var delta = new Vec3(wp.X - camPos.X, wp.Y - camPos.Y, wp.Z - camPos.Z);
                var vp = RotateYawPitch(delta, -yawRad, -pitchRad);
                if (vp.Z <= 0.25) continue;

                double invZ = Math.Max(focalPx, 1.0) / vp.Z;
                var viewDir = new Vec3(-delta.X, -delta.Y, -delta.Z).Normalized();
                var normal = new Vec3(0.25 * viewDir.X + 0.5 * sun.X, 0.85, 0.25 * viewDir.Z + 0.5 * sun.Z).Normalized();
                var half = new Vec3(viewDir.X + sun.X, viewDir.Y + sun.Y, viewDir.Z + sun.Z).Normalized();

                double wrap = n.Kind == PartKind.PomPom ? 0.55 : 0.35;
                double diffuse = Math.Clamp((normal.Dot(sun) + wrap) / (1.0 + wrap), 0.0, 1.0);
                double f0 = n.Kind == PartKind.Charm ? 0.65 : 0.045;
                double fres = f0 + (1.0 - f0) * Math.Pow(1.0 - Math.Clamp(normal.Dot(viewDir), 0.0, 1.0), 5.0);
                double spec = GgxNdf(normal.Dot(half), n.Roughness) * fres;
                if (n.Kind == PartKind.DryNose) spec *= 1.35;
                spec /= (1.0 + 0.25 * spec);

                double light = 0.24 + 0.76 * diffuse;
                result.Add(new ProjectedPrimitive(
                    n.Kind,
                    vw * 0.5 + vp.X * invZ,
                    vh * 0.5 - vp.Y * invZ,
                    Math.Abs(n.Radii.X * invZ),
                    Math.Abs(n.Radii.Y * invZ),
                    vp.Z,
                    Math.Clamp(n.R * light + spec * 0.45, 0.0, 1.0),
                    Math.Clamp(n.G * light + spec * 0.45, 0.0, 1.0),
                    Math.Clamp(n.B * light + spec * 0.45, 0.0, 1.0),
                    spec));
            }

            result.Sort((a, b) => b.Depth.CompareTo(a.Depth));
            return result;
        }
    }
}
