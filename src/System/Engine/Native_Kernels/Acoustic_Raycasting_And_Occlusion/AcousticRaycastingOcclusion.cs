// SPDX-License-Identifier: GPL-3.0-or-later
// AcousticRaycastingOcclusion.cs — C# 12 Wall Occlusion, Mirror Reflections, & Dynamic Echo

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Engine.Acoustics
{
    public enum WallMaterial : byte { OpenDoor = 0, WoodPanel = 1, GlassPane = 2, PlasterStud = 3, StoneMasonry = 4, SteelElevator = 5 }
    public enum AreaAcousticKind : uint { Foyer = 0, TeaRoom = 1, Garden = 2, Porch = 3, Cellar = 4, Storybook = 5 }

    public readonly record struct AcousticWall(double X0, double Y0, double X1, double Y1, WallMaterial Material, double Absorption);
    public readonly record struct OcclusionResult(int WallsCrossed, double DistanceFt, double DelayMs, double LossDb, double Gain, double CutoffHz);
    public readonly record struct DynamicEchoProfile(bool Enabled, double Tap1Ms, double Tap2Ms, double Tap1Gain, double Tap2Gain, double Damping);

    public static class AcousticRaycaster
    {
        public const double SpeedOfSoundFps = 1125.328084;

        public static double WallStcDb(WallMaterial m) => m switch
        {
            WallMaterial.OpenDoor => 0.0,
            WallMaterial.WoodPanel => 9.5,
            WallMaterial.GlassPane => 12.0,
            WallMaterial.PlasterStud => 15.5,
            WallMaterial.StoneMasonry => 24.0,
            WallMaterial.SteelElevator => 28.0,
            _ => 12.0
        };

        public static bool SegmentsIntersect(double ax, double ay, double bx, double by, double cx, double cy, double dx, double dy)
        {
            double rx = bx - ax, ry = by - ay, sx = dx - cx, sy = dy - cy;
            double denom = rx * sy - ry * sx;
            if (Math.Abs(denom) <= 1e-9) return false;
            double qpx = cx - ax, qpy = cy - ay;
            double t = (qpx * sy - qpy * sx) / denom;
            double u = (qpx * ry - qpy * rx) / denom;
            return t >= 1e-9 && t <= 1.0 - 1e-9 && u >= 0.0 && u <= 1.0;
        }

        public static OcclusionResult EvaluateOcclusion(IReadOnlyList<AcousticWall> walls, double sx, double sy, double lx, double ly)
        {
            double dist = Math.Hypot(lx - sx, ly - sy);
            int crossed = 0;
            double loss = 0.0;
            foreach (var w in walls)
            {
                if (w.Material == WallMaterial.OpenDoor) continue;
                if (SegmentsIntersect(sx, sy, lx, ly, w.X0, w.Y0, w.X1, w.Y1))
                {
                    crossed++;
                    loss += WallStcDb(w.Material);
                }
            }
            loss = Math.Min(60.0, loss);
            double gain = (1.0 / (1.0 + 0.045 * dist)) * Math.Pow(10.0, -loss / 20.0);
            double cutoff = Math.Max(450.0, 18000.0 * Math.Pow(0.62, crossed));
            return new OcclusionResult(crossed, dist, (dist / SpeedOfSoundFps) * 1000.0, loss, gain, cutoff);
        }

        public static DynamicEchoProfile ResolveEcho(uint poodleId, AreaAcousticKind area)
        {
            double t1 = poodleId == 2 ? 120.0 : 150.0;
            double t2 = poodleId == 2 ? 250.0 : 300.0;
            return area switch
            {
                AreaAcousticKind.Foyer => new DynamicEchoProfile(true, t1, t2, 0.34, 0.19, 0.38),
                AreaAcousticKind.Cellar => new DynamicEchoProfile(true, t1, t2, 0.42, 0.26, 0.46),
                AreaAcousticKind.Porch => new DynamicEchoProfile(true, t1, t2, 0.16, 0.07, 0.18),
                AreaAcousticKind.TeaRoom => new DynamicEchoProfile(true, t1, t2, 0.22, 0.10, 0.24),
                _ => new DynamicEchoProfile(false, t1, t2, 0.0, 0.0, 0.0)
            };
        }
    }
}
