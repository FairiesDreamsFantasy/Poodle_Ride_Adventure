#nullable enable
// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Characters.Riders.Render
{
    public enum RiderCategory
    {
        PrimaryBabylonFree = 0,
        UncategorizedPreserved = 1,
        BabylonianQuarantined = 2
    }

    public readonly record struct Vec3(double X, double Y, double Z);
    public readonly record struct Vec2(double X, double Y);

    public readonly record struct RenderProjectionInput(
        Vec3 WorldPoint,
        Vec3 CameraOrigin,
        double YawRad,
        double PitchRad,
        double FocalLengthPx,
        double ViewportCenterX,
        double ViewportCenterY,
        double PixelGridSize
    );

    public readonly record struct ProjectedPixelPoint(
        double ScreenX,
        double ScreenY,
        double QuantizedX,
        double QuantizedY,
        double CameraDepth,
        bool InFrontOfCamera
    );

    public readonly record struct PhilipGeometrySpec(
        string CanonicalId,
        RiderCategory PreservedCategory,
        bool IsBabylonFree,
        double CameraHeightOffset,
        double EyeLevelOffset,
        double FieldOfViewDeg
    );

    public static class RiderRenderPipeline
    {
        private static double Quantize(double value, double grid)
        {
            double g = Math.Max(1.0, grid);
            return Math.Floor(value / g + 0.5) * g;
        }

        public static ProjectedPixelPoint ProjectAndPixelate(RenderProjectionInput input)
        {
            double dx = input.WorldPoint.X - input.CameraOrigin.X;
            double dy = input.WorldPoint.Y - input.CameraOrigin.Y;
            double dz = input.WorldPoint.Z - input.CameraOrigin.Z;

            double cosY = Math.Cos(input.YawRad);
            double sinY = Math.Sin(input.YawRad);
            double cosP = Math.Cos(input.PitchRad);
            double sinP = Math.Sin(input.PitchRad);

            double vx = dx * cosY - dz * sinY;
            double vzYaw = dx * sinY + dz * cosY;
            double vy = dy * cosP - vzYaw * sinP;
            double vz = dy * sinP + vzYaw * cosP;

            if (vz <= 0.1)
            {
                return new ProjectedPixelPoint(0.0, 0.0, 0.0, 0.0, vz, false);
            }

            double f = Math.Max(50.0, input.FocalLengthPx);
            double sx = input.ViewportCenterX + (vx / vz) * f;
            double sy = input.ViewportCenterY - (vy / vz) * f;
            return new ProjectedPixelPoint(
                sx,
                sy,
                Quantize(sx, input.PixelGridSize),
                Quantize(sy, input.PixelGridSize),
                vz,
                true
            );
        }

        public static double PolygonSignedArea(IReadOnlyList<Vec2> vertices)
        {
            if (vertices.Count < 3) return 0.0;
            double twice = 0.0;
            for (int i = 0; i < vertices.Count; i++)
            {
                int j = (i + 1) % vertices.Count;
                twice += (vertices[i].X * vertices[j].Y) - (vertices[j].X * vertices[i].Y);
            }
            return 0.5 * twice;
        }

        public static bool IsCounterClockwise(IReadOnlyList<Vec2> vertices)
            => PolygonSignedArea(vertices) > 1e-9;

        public static double BlendLimbAngleDeg(
            double baseDeg,
            double strideAmpDeg,
            double phaseRad,
            double lean01
        )
        {
            double l = Math.Clamp(lean01, 0.0, 1.0);
            return baseDeg + strideAmpDeg * Math.Sin(phaseRad) + l * 14.0;
        }

        public static PhilipGeometrySpec GetPreservedPhilipSpec() => new(
            "philip",
            RiderCategory.UncategorizedPreserved,
            false,
            66.0,
            3.5,
            95.0
        );
    }
}
