// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (C# 12)

using System;

namespace PoodleRideAdventure.System.AI.Reverb
{
    public enum ZoneClass : byte
    {
        EnclosedRoom = 0,
        GrandFoyer = 1,
        PorchOpen = 2,
        ArchwayPortal = 3,
        OutdoorGarden = 4,
        MeditationHall = 5,
        CavernStone = 6
    }

    public enum CraftedPoodleEcho : byte
    {
        Abigay = 0,
        AnninneAmelia = 1,
        Dymond = 2,
        Abigail = 3
    }

    public readonly record struct RoomGeometry(
        double LengthFt,
        double WidthFt,
        double HeightFt,
        double FloorAlpha,
        double WallAlpha,
        double CeilingAlpha,
        double HumidityPct,
        double OpenApertureRatio,
        ZoneClass Zone);

    public readonly record struct ReverbSolution(
        bool DryBypass,
        double VolumeM3,
        double SurfaceAreaM2,
        double MeanAlpha,
        double Rt60Sec,
        double PredelayMs,
        double WetGain,
        double DampingHz,
        double SchroederHz,
        double CriticalDistM);

    public readonly record struct BarkEchoPlan(
        bool EchoActive,
        double PrimaryDelayMs,
        double SecondaryDelayMs,
        double PrimaryGain,
        double SecondaryGain,
        double FeedbackLimit);

    public static class ReverbAdaptationEngine
    {
        public const double FtToMeters = 0.3048;
        public const double SpeedOfSoundMs = 343.2;
        public const double EyringConstant = 0.161;

        public static double AirAttenuationM(double humidityPct)
        {
            double rh = Math.Clamp(humidityPct, 10.0, 95.0);
            double dryExcess = (100.0 - rh) / 90.0;
            return 0.0012 + (0.0048 * dryExcess * dryExcess);
        }

        public static bool IsDryBypass(RoomGeometry geom) =>
            geom.Zone is ZoneClass.PorchOpen or ZoneClass.ArchwayPortal or ZoneClass.OutdoorGarden or ZoneClass.MeditationHall
            || geom.OpenApertureRatio >= 0.42;

        public static ReverbSolution SolveCavity(RoomGeometry geom)
        {
            double lx = Math.Clamp(geom.LengthFt, 6.0, 2000.0) * FtToMeters;
            double ly = Math.Clamp(geom.WidthFt, 6.0, 2000.0) * FtToMeters;
            double lz = Math.Clamp(geom.HeightFt, 7.0, 240.0) * FtToMeters;

            double vol = lx * ly * lz;
            double areaFloor = lx * ly;
            double areaWalls = 2.0 * (lx + ly) * lz;
            double totalArea = (2.0 * areaFloor) + areaWalls;

            double aFloor = Math.Clamp(geom.FloorAlpha, 0.01, 0.98);
            double aWall = Math.Clamp(geom.WallAlpha, 0.01, 0.98);
            double aCeil = Math.Clamp(geom.CeilingAlpha, 0.01, 0.98);
            double openR = Math.Clamp(geom.OpenApertureRatio, 0.0, 0.95);

            double closedAlpha = ((areaFloor * aFloor) + (areaWalls * aWall) + (areaFloor * aCeil)) / totalArea;
            double effAlpha = Math.Clamp(((1.0 - openR) * closedAlpha) + (openR * 0.99), 0.02, 0.985);

            if (IsDryBypass(geom))
            {
                return new ReverbSolution(true, vol, totalArea, effAlpha, 0.0, 0.0, 0.0, 12000.0, 0.0, 1e6);
            }

            double mAir = AirAttenuationM(geom.HumidityPct);
            double denom = (-totalArea * Math.Log(1.0 - effAlpha)) + (4.0 * mAir * vol);
            double rt60 = Math.Clamp(denom > 1e-6 ? ((EyringConstant * vol) / denom) : 0.25, 0.12, 4.80);

            double meanFreePath = (4.0 * vol) / totalArea;
            double predelayMs = Math.Clamp((meanFreePath / SpeedOfSoundMs) * 1000.0, 4.0, 68.0);
            double wet = Math.Clamp((1.0 - effAlpha) * (0.14 + (0.16 * Math.Log(1.0 + rt60))), 0.04, 0.52);
            double dampingHz = Math.Clamp(8800.0 - (effAlpha * 5400.0) - (mAir * 320000.0), 1800.0, 9200.0);

            return new ReverbSolution(
                false, vol, totalArea, effAlpha, rt60, predelayMs, wet, dampingHz,
                2000.0 * Math.Sqrt(rt60 / vol),
                0.057 * Math.Sqrt(vol / rt60));
        }

        public static BarkEchoPlan ComputeBarkEcho(CraftedPoodleEcho poodle, ReverbSolution sol)
        {
            double d1 = poodle == CraftedPoodleEcho.AnninneAmelia ? 120.0 : 150.0;
            double d2 = poodle == CraftedPoodleEcho.AnninneAmelia ? 250.0 : 300.0;
            if (sol.DryBypass || sol.Rt60Sec < 0.20)
            {
                return new BarkEchoPlan(false, d1, d2, 0.0, 0.0, 0.0);
            }
            double scale = Math.Clamp((sol.Rt60Sec - 0.15) / 2.20, 0.10, 1.00);
            return new BarkEchoPlan(
                true, d1, d2,
                Math.Clamp(0.32 * scale, 0.04, 0.36),
                Math.Clamp(0.16 * scale, 0.02, 0.20),
                Math.Clamp(0.28 * scale, 0.05, 0.34));
        }
    }
}
