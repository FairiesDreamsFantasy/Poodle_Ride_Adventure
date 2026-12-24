// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Navigation
{
    public enum TeaDoor { None = 0, East = 1, South = 2 }

    public readonly record struct TeaTable(double CenterXFt, double CenterYFt, double HalfWFt, double HalfHFt);
    public readonly record struct TeaDoorway(TeaDoor Door, double MinXFt, double MaxXFt, double MinYFt, double MaxYFt, double ThresholdSpanFt);

    public static class TeaRoomClearanceKernel
    {
        public const double DoorMinFt = 30.0;
        public const double DoorMaxFt = 40.0;
        public const double CorridorYFt = 200.0;
        public const double CorridorHalfFt = 18.0;

        public static double CircleAabbClearance(double pxFt, double pyFt, double radiusFt, in TeaTable t)
        {
            double cx = Math.Clamp(pxFt, t.CenterXFt - t.HalfWFt, t.CenterXFt + t.HalfWFt);
            double cy = Math.Clamp(pyFt, t.CenterYFt - t.HalfHFt, t.CenterYFt + t.HalfHFt);
            return Math.Hypot(pxFt - cx, pyFt - cy) - Math.Max(0.5, radiusFt);
        }

        public static bool RespectsCorridor(in TeaTable t, double poodleRadiusFt) =>
            CircleAabbClearance(t.CenterXFt, CorridorYFt, Math.Max(1.0, poodleRadiusFt), t) >= CorridorHalfFt * 0.5;

        public static bool IsDoorwayValid(in TeaDoorway d) =>
            d.Door != TeaDoor.None &&
            d.ThresholdSpanFt is >= DoorMinFt and <= DoorMaxFt &&
            d.MaxXFt > d.MinXFt && d.MaxYFt > d.MinYFt;
    }
}
