// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (C# 12)

using System;

namespace PoodleRideAdventure.System.AI.Landing
{
    public enum SurfaceId : byte
    {
        HardwoodOak = 0, HardwoodCedar = 1, MarblePolished = 2, TravertineStone = 3,
        CeramicTile = 4, PorcelainGlazed = 5, PlushCarpet = 6, WovenRug = 7,
        ConcreteSmooth = 8, ConcreteBrushed = 9, SlateDry = 10, SlateWet = 11,
        SteelDeck = 12, ElevatorSteel = 13, GlassSkyRamp = 14, LinoleumKitchen = 15,
        ShortGrass = 16, TallMeadowGrass = 17, PackedDirt = 18, LooseSoil = 19,
        FineGravel = 20, CoarseGravel = 21, DrySand = 22, WetSand = 23,
        Cobblestone = 24, BrickPaver = 25, WoodPorchHollow = 26, WoodBridgePlank = 27,
        AutumnLeaves = 28, PowderSnow = 29, IceSheet = 30, GardenMulch = 31
    }

    public readonly record struct SurfaceSpec(
        SurfaceId Id, double ImpedanceMRayl, double Restitution, double FrictionMu,
        double GranularFactor, double HollowQ, double ModalFreqHz, bool IsOutdoor);

    public readonly record struct LandingInput(
        SurfaceId Surface, double VerticalSpeedFps, double HorizontalSpeedFps,
        double PoodleMassLb, double RiderMassLb, bool IsRunningJump,
        bool IsBabylonianCharacter, bool GameplayPausedOrExiting);

    public sealed class LandingProfile
    {
        public bool Allowed { get; set; }
        public bool Cancelled { get; set; }
        public double ForelimbGain { get; set; }
        public double HindlimbGain { get; set; }
        public double HindlimbDelayMs { get; set; }
        public double BrakingShearGain { get; set; }
        public double GranularScatterGain { get; set; }
        public uint GranularBurstCount { get; set; }
        public double MicroSkidGain { get; set; }
        public double MicroSkidMs { get; set; }
        public double ModalCenterHz { get; set; }
        public double ModalQ { get; set; } = 1.0;
        public double LowpassCutoffHz { get; set; } = 1000.0;
    }

    public static class LandingAcousticsEngine
    {
        public const double ForeLoadShare = 0.62;
        public const double HindLoadShare = 0.38;

        private static readonly SurfaceSpec[] Surfaces =
        {
            new(SurfaceId.HardwoodOak,      2.90, 0.34, 0.56, 0.00, 3.8, 210.0, false),
            new(SurfaceId.HardwoodCedar,    2.15, 0.31, 0.58, 0.00, 4.4, 185.0, false),
            new(SurfaceId.MarblePolished,  15.20, 0.58, 0.22, 0.00, 1.4, 680.0, false),
            new(SurfaceId.TravertineStone, 11.80, 0.50, 0.44, 0.04, 1.6, 540.0, false),
            new(SurfaceId.CeramicTile,     12.40, 0.52, 0.38, 0.00, 1.8, 610.0, false),
            new(SurfaceId.PorcelainGlazed, 13.60, 0.55, 0.26, 0.00, 1.7, 660.0, false),
            new(SurfaceId.PlushCarpet,      0.28, 0.08, 0.88, 0.05, 0.8,  95.0, false),
            new(SurfaceId.WovenRug,         0.42, 0.12, 0.82, 0.06, 1.0, 115.0, false),
            new(SurfaceId.ConcreteSmooth,   9.60, 0.48, 0.52, 0.02, 1.2, 460.0, false),
            new(SurfaceId.ConcreteBrushed,  9.20, 0.44, 0.72, 0.08, 1.2, 430.0, true),
            new(SurfaceId.SlateDry,        11.10, 0.49, 0.48, 0.02, 1.5, 520.0, true),
            new(SurfaceId.SlateWet,        11.40, 0.46, 0.19, 0.12, 1.5, 560.0, true),
            new(SurfaceId.SteelDeck,       45.60, 0.62, 0.34, 0.00, 6.2, 740.0, false),
            new(SurfaceId.ElevatorSteel,   44.80, 0.60, 0.32, 0.00, 5.8, 710.0, false),
            new(SurfaceId.GlassSkyRamp,    14.50, 0.64, 0.24, 0.00, 4.9, 820.0, false),
            new(SurfaceId.LinoleumKitchen,  1.85, 0.26, 0.42, 0.00, 1.6, 240.0, false),
            new(SurfaceId.ShortGrass,       0.55, 0.14, 0.76, 0.18, 0.9, 125.0, true),
            new(SurfaceId.TallMeadowGrass,  0.40, 0.10, 0.80, 0.34, 0.8, 110.0, true),
            new(SurfaceId.PackedDirt,       1.45, 0.20, 0.68, 0.26, 1.1, 175.0, true),
            new(SurfaceId.LooseSoil,        0.72, 0.11, 0.64, 0.58, 0.9, 140.0, true),
            new(SurfaceId.FineGravel,       1.90, 0.18, 0.54, 0.84, 1.1, 390.0, true),
            new(SurfaceId.CoarseGravel,     2.60, 0.22, 0.50, 0.96, 1.2, 440.0, true),
            new(SurfaceId.DrySand,          0.62, 0.07, 0.58, 0.88, 0.7, 160.0, true),
            new(SurfaceId.WetSand,          1.65, 0.15, 0.62, 0.42, 0.9, 205.0, true),
            new(SurfaceId.Cobblestone,     10.40, 0.46, 0.60, 0.10, 1.4, 495.0, true),
            new(SurfaceId.BrickPaver,       7.80, 0.41, 0.66, 0.08, 1.4, 420.0, true),
            new(SurfaceId.WoodPorchHollow,  2.30, 0.33, 0.60, 0.04, 6.4, 155.0, true),
            new(SurfaceId.WoodBridgePlank,  2.55, 0.35, 0.62, 0.05, 5.9, 170.0, true),
            new(SurfaceId.AutumnLeaves,     0.34, 0.09, 0.46, 0.92, 0.8, 290.0, true),
            new(SurfaceId.PowderSnow,       0.22, 0.05, 0.36, 0.78, 0.6, 130.0, true),
            new(SurfaceId.IceSheet,         3.50, 0.54, 0.09, 0.06, 2.6, 790.0, true),
            new(SurfaceId.GardenMulch,      0.48, 0.10, 0.70, 0.74, 0.9, 165.0, true)
        };

        public static SurfaceSpec? GetSurface(SurfaceId id) =>
            (int)id >= 0 && (int)id < Surfaces.Length ? Surfaces[(int)id] : null;

        public static double ReflectionCoeff(double zPaw, double zSurface)
        {
            double zp = zPaw > 0.05 ? zPaw : 1.55;
            double zs = zSurface > 0.05 ? zSurface : 0.05;
            return Math.Abs((zs - zp) / (zs + zp));
        }

        public static LandingProfile Synthesize(LandingInput input)
        {
            var profile = new LandingProfile();
            if (input.IsBabylonianCharacter) return profile;
            if (input.GameplayPausedOrExiting)
            {
                profile.Cancelled = true;
                return profile;
            }
            var specOpt = GetSurface(input.Surface);
            if (!specOpt.HasValue) return profile;
            var spec = specOpt.Value;

            double vVert = Math.Abs(input.VerticalSpeedFps);
            double vHoriz = Math.Abs(input.HorizontalSpeedFps);
            double mass = Math.Clamp(input.PoodleMassLb + input.RiderMassLb, 25.0, 320.0);
            double impact = Math.Clamp((vVert / 18.0) * Math.Sqrt(mass / 120.0), 0.12, 1.35);
            double stiff = 0.65 + (0.55 * ReflectionCoeff(1.55, spec.ImpedanceMRayl));

            profile.Allowed = true;
            profile.ForelimbGain = Math.Clamp(impact * ForeLoadShare * stiff * 1.30, 0.08, 1.00);
            profile.HindlimbGain = Math.Clamp(impact * HindLoadShare * stiff * 1.30, 0.05, 0.85);
            profile.HindlimbDelayMs = Math.Clamp((input.IsRunningJump ? 44.0 : 72.0) - Math.Clamp(vHoriz * 1.15, 0.0, 28.0), 32.0, 95.0);

            double horizNorm = Math.Clamp(vHoriz / 24.0, 0.0, 1.25);
            profile.BrakingShearGain = Math.Clamp(spec.FrictionMu * horizNorm * impact * 0.72, 0.0, 0.90);

            double scatter = spec.GranularFactor * ((0.55 * impact) + (0.45 * horizNorm));
            profile.GranularScatterGain = Math.Clamp(scatter, 0.0, 0.95);
            profile.GranularBurstCount = scatter > 0.08 ? (uint)Math.Clamp(Math.Round(2.0 + (scatter * 9.0)), 2.0, 12.0) : 0U;

            if (spec.FrictionMu < 0.30 && vHoriz > 4.0)
            {
                double slip = (0.30 - spec.FrictionMu) / 0.30;
                profile.MicroSkidGain = Math.Clamp(slip * horizNorm * 0.85, 0.05, 0.80);
                profile.MicroSkidMs = Math.Clamp(55.0 + (slip * vHoriz * 8.5), 55.0, 240.0);
            }

            profile.ModalCenterHz = spec.ModalFreqHz * (0.94 + (0.12 * Math.Clamp(impact, 0.0, 1.0)));
            profile.ModalQ = spec.HollowQ;
            profile.LowpassCutoffHz = Math.Clamp(900.0 + (spec.ImpedanceMRayl * 240.0) + (spec.GranularFactor * 2800.0), 950.0, 11500.0);
            return profile;
        }
    }
}
