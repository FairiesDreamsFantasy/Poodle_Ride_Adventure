// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — 3D Spherical Projection & Head Stability Bridge (C# 12)

using System;

namespace PoodleRideAdventure.System.Visuals.Spherical3D
{
    public enum BodyPartGroup : byte
    {
        TorsoOrLimb = 0,
        HeadOrNose = 1,
        RiderTorso = 2
    }

    public readonly struct Vec3D
    {
        public double X { get; init; }
        public double Y { get; init; }
        public double Z { get; init; }

        public Vec3D(double x, double y, double z)
        {
            X = x;
            Y = y;
            Z = z;
        }
    }

    public readonly struct QuatD
    {
        public double W { get; init; }
        public double X { get; init; }
        public double Y { get; init; }
        public double Z { get; init; }

        public QuatD(double w, double x, double y, double z)
        {
            W = w;
            X = x;
            Y = y;
            Z = z;
        }

        public static QuatD FromEulerYxz(double yawRad, double pitchRad, double rollRad)
        {
            double cy = Math.Cos(yawRad * 0.5), sy = Math.Sin(yawRad * 0.5);
            double cp = Math.Cos(pitchRad * 0.5), sp = Math.Sin(pitchRad * 0.5);
            double cr = Math.Cos(rollRad * 0.5), sr = Math.Sin(rollRad * 0.5);
            var q = new QuatD(
                cy * cp * cr + sy * sp * sr,
                cy * sp * cr + sy * cp * sr,
                sy * cp * cr - cy * sp * sr,
                cy * cp * sr - sy * sp * cr);
            double mag = Math.Sqrt(q.W * q.W + q.X * q.X + q.Y * q.Y + q.Z * q.Z);
            return mag < 1e-12 ? new QuatD(1, 0, 0, 0) : new QuatD(q.W / mag, q.X / mag, q.Y / mag, q.Z / mag);
        }

        public Vec3D Rotate(Vec3D v)
        {
            double tx = 2.0 * (Y * v.Z - Z * v.Y);
            double ty = 2.0 * (Z * v.X - X * v.Z);
            double tz = 2.0 * (X * v.Y - Y * v.X);
            return new Vec3D(
                v.X + W * tx + (Y * tz - Z * ty),
                v.Y + W * ty + (Z * tx - X * tz),
                v.Z + W * tz + (X * ty - Y * tx));
        }
    }

    public readonly struct ProjectedSphere
    {
        public uint Id { get; init; }
        public double ScreenX { get; init; }
        public double ScreenY { get; init; }
        public double ScreenRadius { get; init; }
        public double ViewDepth { get; init; }
        public bool Visible { get; init; }
    }

    public static class Spherical3DBridge
    {
        public static Vec3D ApplyHeadStabilityKinematics(
            BodyPartGroup group,
            Vec3D localPos,
            double poodleYOffset,
            double riderYOffset,
            double riderLeanRad)
        {
            if (group == BodyPartGroup.HeadOrNose)
            {
                return new Vec3D(localPos.X, localPos.Y + poodleYOffset, localPos.Z);
            }
            if (group == BodyPartGroup.RiderTorso)
            {
                double c = Math.Cos(riderLeanRad);
                double s = Math.Sin(riderLeanRad);
                double ry = localPos.Y * c - localPos.Z * s;
                double rz = localPos.Y * s + localPos.Z * c;
                return new Vec3D(localPos.X, ry + poodleYOffset + riderYOffset, rz);
            }
            return new Vec3D(localPos.X, localPos.Y + poodleYOffset, localPos.Z);
        }

        public static ProjectedSphere ProjectSphere(
            uint id,
            BodyPartGroup group,
            Vec3D localCenter,
            double radius,
            QuatD modelRot,
            Vec3D modelOrigin,
            Vec3D camPos,
            double camYawRad,
            double camPitchRad,
            double focalPx,
            double cx,
            double cy,
            double poodleYOffset,
            double riderYOffset,
            double riderLeanRad)
        {
            Vec3D kin = ApplyHeadStabilityKinematics(group, localCenter, poodleYOffset, riderYOffset, riderLeanRad);
            Vec3D rot = modelRot.Rotate(kin);

            double dx = rot.X + modelOrigin.X - camPos.X;
            double dy = rot.Y + modelOrigin.Y - camPos.Y;
            double dz = rot.Z + modelOrigin.Z - camPos.Z;

            double cosy = Math.Cos(-camYawRad), siny = Math.Sin(-camYawRad);
            double vx1 = dx * cosy - dz * siny;
            double vz1 = dx * siny + dz * cosy;

            double cosp = Math.Cos(-camPitchRad), sinp = Math.Sin(-camPitchRad);
            double vy = dy * cosp - vz1 * sinp;
            double vz = dy * sinp + vz1 * cosp;

            if (vz <= 0.25 || vz >= 500.0)
            {
                return new ProjectedSphere { Id = id, ViewDepth = vz, Visible = false };
            }

            double invZ = focalPx / vz;
            double sr = radius * invZ;
            return new ProjectedSphere
            {
                Id = id,
                ScreenX = cx + vx1 * invZ,
                ScreenY = cy - vy * invZ,
                ScreenRadius = sr,
                ViewDepth = vz,
                Visible = sr > 0.25
            };
        }

        public static void SortBackToFront(ProjectedSphere[] spheres)
        {
            Array.Sort(spheres, (a, b) => b.ViewDepth.CompareTo(a.ViewDepth));
        }
    }
}
