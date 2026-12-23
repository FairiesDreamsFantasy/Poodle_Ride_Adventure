// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Exact SI/Imperial Units & Room Cavity Acoustics Math Kernel (C# 12)

using System;

namespace PoodleRideAdventure.System.Engine.NativeKernels.UnitsAndAcousticsMath
{
    public readonly record struct RoomGeometry(
        double LengthFt, double WidthFt, double HeightFt,
        double VolumeM3, double SurfaceAreaM2, double MeanFreePathM,
        double AxialModeXHz, double AxialModeYHz, double AxialModeZHz, double SchroederFreqHz);

    public static class UnitsAcoustics
    {
        public const double FtToMeters = 0.3048;
        public const double LbToKg = 0.45359237;
        public const double KelvinOffset = 273.15;
        public const double StdAtmPa = 101325.0;

        public static double FtToM(double ft) => double.IsFinite(ft) ? ft * FtToMeters : 0.0;
        public static double MToFt(double m) => double.IsFinite(m) ? m / FtToMeters : 0.0;
        public static double LbToKgConv(double lb) => double.IsFinite(lb) ? lb * LbToKg : 0.0;
        public static double FToC(double f) => double.IsFinite(f) ? (f - 32.0) * (5.0 / 9.0) : 0.0;
        public static double CToF(double c) => double.IsFinite(c) ? c * (9.0 / 5.0) + 32.0 : 32.0;

        public static double SpeedOfSoundMps(double tempC, double rh = 0.45)
        {
            double tc = Math.Clamp(double.IsFinite(tempC) ? tempC : 20.0, -40.0, 60.0);
            double h = Math.Clamp(double.IsFinite(rh) ? rh : 0.45, 0.0, 1.0);
            double cDry = 331.3 * Math.Sqrt(1.0 + tc / KelvinOffset);
            double pSat = 610.94 * Math.Exp((17.625 * tc) / (tc + 243.04));
            return cDry * (1.0 + 0.16 * (h * pSat / StdAtmPa));
        }

        public static double NormalizeDegrees360(double deg)
        {
            double d = (double.IsFinite(deg) ? deg : 0.0) % 360.0;
            return d < 0.0 ? d + 360.0 : d;
        }

        public static int BearingTo8WayIndex(double degCwFromNorth) =>
            (int)Math.Floor((NormalizeDegrees360(degCwFromNorth) + 22.5) / 45.0) & 7;

        public static RoomGeometry ComputeRoomGeometry(double lFt, double wFt, double hFt, double tempC, double rt60Sec)
        {
            double lf = Math.Clamp(lFt, 1.0, 5000.0), wf = Math.Clamp(wFt, 1.0, 5000.0), hf = Math.Clamp(hFt, 1.0, 500.0);
            double lm = FtToM(lf), wm = FtToM(wf), hm = FtToM(hf);
            double vol = lm * wm * hm, area = 2.0 * (lm * wm + lm * hm + wm * hm);
            double c = SpeedOfSoundMps(tempC, 0.45);
            double rt = Math.Clamp(rt60Sec, 0.05, 15.0);
            return new RoomGeometry(lf, wf, hf, vol, area, 4.0 * vol / area,
                c / (2.0 * lm), c / (2.0 * wm), c / (2.0 * hm), 2000.0 * Math.Sqrt(rt / vol));
        }
    }
}
