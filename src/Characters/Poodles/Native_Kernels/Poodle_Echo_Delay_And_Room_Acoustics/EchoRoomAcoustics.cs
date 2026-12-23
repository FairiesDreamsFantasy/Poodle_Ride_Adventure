// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Acoustics
{
    public enum EchoPoodleId
    {
        Abigay = 0,
        AnninneAmelia = 1,
        Dymond = 2,
        Abigail = 3,
        Classic = 4,
        Babylonian = 5
    }

    public enum EchoAreaId
    {
        Foyer = 0,
        Garden = 1,
        Porch = 2,
        TeaRoom = 3,
        DishwasherRoom = 4,
        LobbyElevator = 5,
        RuggedField = 6,
        StorybookHall = 7
    }

    public readonly record struct RoomAcousticSpec(
        EchoAreaId Area,
        double VolumeM3,
        double SurfaceAreaM2,
        double OpennessFactor,
        bool EchoEnabled,
        double[] BandAlpha
    );

    public readonly record struct EchoTapProfile(
        EchoPoodleId Poodle,
        EchoAreaId Area,
        bool Active,
        double Tap1Ms,
        double Tap2Ms,
        double Tap1Gain,
        double Tap2Gain,
        double FeedbackGain,
        double LowpassCutoffHz,
        double Rt60_1kHz_S,
        double DirectWetMix
    );

    public static class EchoRoomAcousticsKernel
    {
        public const double AnninneTap1Ms = 120.0;
        public const double AnninneTap2Ms = 250.0;
        public const double CoreTap1Ms = 150.0;
        public const double CoreTap2Ms = 300.0;
        public const double SpeedOfSoundMps = 343.2;

        private static readonly double[] OctaveFreqs = { 125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0 };

        private static readonly RoomAcousticSpec[] Rooms =
        {
            new(EchoAreaId.Foyer, 1480.0, 790.0, 0.08, true, new[] { 0.03, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11, 0.15 }),
            new(EchoAreaId.Garden, 18000.0, 4200.0, 0.96, false, new[] { 0.62, 0.68, 0.74, 0.80, 0.86, 0.90, 0.93, 0.95 }),
            new(EchoAreaId.Porch, 920.0, 510.0, 0.54, true, new[] { 0.26, 0.30, 0.34, 0.38, 0.42, 0.46, 0.51, 0.56 }),
            new(EchoAreaId.TeaRoom, 410.0, 340.0, 0.05, true, new[] { 0.14, 0.16, 0.19, 0.22, 0.25, 0.28, 0.32, 0.37 }),
            new(EchoAreaId.DishwasherRoom, 240.0, 232.0, 0.03, true, new[] { 0.04, 0.04, 0.05, 0.06, 0.07, 0.09, 0.12, 0.16 }),
            new(EchoAreaId.LobbyElevator, 38.0, 68.0, 0.02, true, new[] { 0.02, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11 }),
            new(EchoAreaId.RuggedField, 24000.0, 5600.0, 0.98, false, new[] { 0.72, 0.78, 0.84, 0.88, 0.91, 0.94, 0.96, 0.98 }),
            new(EchoAreaId.StorybookHall, 840.0, 560.0, 0.06, true, new[] { 0.16, 0.18, 0.21, 0.24, 0.27, 0.31, 0.35, 0.40 })
        };

        public static RoomAcousticSpec GetRoomSpec(EchoAreaId area) => Rooms[(int)area];

        public static double AirAttenuationDbPerM(double freqHz, double tempC, double relHumidity)
        {
            double f = Math.Max(60.0, freqHz);
            double tk = Math.Max(220.0, tempC + 273.15);
            double rh = Math.Clamp(relHumidity, 5.0, 100.0);
            double tRel = tk / 293.15;
            double psat = Math.Pow(10.0, -6.8346 * Math.Pow(273.16 / tk, 1.261) + 4.6151);
            double h = rh * psat;
            double frO = 24.0 + 40400.0 * h * ((0.02 + h) / (0.391 + h));
            double frN = Math.Pow(tRel, -0.5) * (9.0 + 280.0 * h * Math.Exp(-4.17 * (Math.Pow(tRel, -1.0 / 3.0) - 1.0)));
            double f2 = f * f;
            double alphaNp = f2 * (1.84e-11 * Math.Sqrt(tRel) + Math.Pow(tRel, -2.5) * (
                0.01275 * Math.Exp(-2239.1 / tk) / (frO + f2 / frO) +
                0.1068 * Math.Exp(-3352.0 / tk) / (frN + f2 / frN)));
            return 8.685889638 * alphaNp;
        }

        public static double ComputeEyringRt60(in RoomAcousticSpec room, int bandIndex)
        {
            if (!room.EchoEnabled || bandIndex < 0 || bandIndex >= OctaveFreqs.Length) return 0.0;
            double alpha = Math.Clamp(room.BandAlpha[bandIndex], 0.005, 0.995);
            double airNpM = AirAttenuationDbPerM(OctaveFreqs[bandIndex], 21.0, 48.0) / 4.342944819;
            double denom = room.SurfaceAreaM2 * (-Math.Log(1.0 - alpha)) + 4.0 * airNpM * room.VolumeM3;
            if (denom <= 1e-9) return 0.0;
            return (0.161 * room.VolumeM3 / denom) * (1.0 - 0.65 * Math.Clamp(room.OpennessFactor, 0.0, 1.0));
        }

        public static EchoTapProfile BuildProfile(EchoPoodleId poodle, EchoAreaId area, double distanceM = 4.0, double tempC = 21.0)
        {
            if (poodle == EchoPoodleId.Babylonian)
                return new(poodle, area, false, 0.0, 0.0, 0.0, 0.0, 0.0, 1600.0, 0.0, 0.0);

            RoomAcousticSpec room = GetRoomSpec(area);
            double soundMps = SpeedOfSoundMps * Math.Sqrt(Math.Max(220.0, tempC + 273.15) / 293.15);
            double tScale = SpeedOfSoundMps / soundMps;
            double t1 = (poodle == EchoPoodleId.AnninneAmelia ? AnninneTap1Ms : CoreTap1Ms) * tScale;
            double t2 = (poodle == EchoPoodleId.AnninneAmelia ? AnninneTap2Ms : CoreTap2Ms) * tScale;
            double rt60 = ComputeEyringRt60(room, 3);
            if (!room.EchoEnabled)
                return new(poodle, area, false, t1, t2, 0.0, 0.0, 0.0, 8000.0, 0.0, 0.0);

            double dist = Math.Clamp(distanceM, 0.5, 60.0);
            double scale = 1.0 - 0.55 * room.OpennessFactor;
            double g1 = Math.Min(0.48, 0.34 * (1.0 - room.BandAlpha[3]) * scale / (1.0 + 0.04 * dist));
            double g2 = Math.Min(0.32, 0.62 * g1);
            double rtNorm = Math.Clamp(rt60, 0.15, 2.6);
            double fb = Math.Min(0.68, 0.14 + 0.20 * rtNorm * scale);
            double wet = Math.Min(0.42, 0.12 + 0.16 * rtNorm * scale);
            double lp = 2800.0 + 3600.0 * (1.0 - room.BandAlpha[6]);
            return new(poodle, area, true, t1, t2, g1, g2, fb, lp, rt60, wet);
        }
    }
}
