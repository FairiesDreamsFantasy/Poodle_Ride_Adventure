// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Input
{
    public enum CompassOctant { N = 0, NE = 1, E = 2, SE = 3, S = 4, SW = 5, W = 6, NW = 7 }

    public sealed class CedellaJoystickController
    {
        public const double RotDegPerSec = 180.0;
        public const double OctantDeg = 45.0;

        public double PosX { get; private set; }
        public double PosY { get; private set; }
        public double HeadingDeg { get; private set; }
        public CompassOctant LastAnnouncedOctant { get; private set; }

        public CedellaJoystickController(double x = 0.0, double y = 0.0, double headingDeg = 0.0)
        {
            PosX = x;
            PosY = y;
            HeadingDeg = WrapDeg(headingDeg);
            LastAnnouncedOctant = OctantOf(HeadingDeg);
        }

        public static double WrapDeg(double deg)
        {
            double w = deg % 360.0;
            return w < 0.0 ? w + 360.0 : w;
        }

        public static CompassOctant OctantOf(double deg) =>
            (CompassOctant)(((int)Math.Floor(WrapDeg(deg + 22.5) / OctantDeg)) & 7);

        public (bool OctantCrossed, bool BypassedGridSnap) StepNumpad(byte mask, double speedUps, double dtS)
        {
            if (dtS <= 0.0) return (false, true);
            double dt = Math.Min(0.1, dtS);
            double rotDir = ((mask & (1 << 4)) != 0 ? -1.0 : 0.0) + ((mask & (1 << 6)) != 0 ? 1.0 : 0.0);
            HeadingDeg = WrapDeg(HeadingDeg + rotDir * RotDegPerSec * dt);
            var oct = OctantOf(HeadingDeg);
            bool crossed = oct != LastAnnouncedOctant;
            LastAnnouncedOctant = oct;

            double fwd = ((mask & (1 << 8)) != 0 ? 1.0 : 0.0) - ((mask & (1 << 2)) != 0 ? 1.0 : 0.0);
            double strafe = 0.0;
            const double d = 0.7071067811865475;
            if ((mask & (1 << 7)) != 0) { fwd += d; strafe -= d; }
            if ((mask & (1 << 9)) != 0) { fwd += d; strafe += d; }
            if ((mask & (1 << 1)) != 0) { fwd -= d; strafe -= d; }
            if ((mask & (1 << 3)) != 0) { fwd -= d; strafe += d; }
            double mag = Math.Hypot(fwd, strafe);
            if (mag > 1.0) { fwd /= mag; strafe /= mag; }
            double rad = HeadingDeg * (Math.PI / 180.0);
            PosX += (fwd * Math.Sin(rad) + strafe * Math.Cos(rad)) * speedUps * dt;
            PosY += (fwd * Math.Cos(rad) - strafe * Math.Sin(rad)) * speedUps * dt;
            return (crossed, true);
        }
    }
}
