// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Surface Impact Acoustics Bridge (C# 12)
// Complete managed implementation of the 32-surface SI contact acoustics model,
// acoustic impedance transmission, Hertzian contact timing, and Babylonian isolation.

#nullable enable

using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.SurfaceImpactAcoustics;

public enum SurfaceSubstrateId
{
    Marble = 0,
    Hardwood = 1,
    CeramicTile = 2,
    Linoleum = 3,
    Carpet = 4,
    Terrazzo = 5,
    Slate = 6,
    Concrete = 7,
    Brick = 8,
    Glass = 9,
    MetalGrate = 10,
    SteelDeck = 11,
    RubberMat = 12,
    Cork = 13,
    Bamboo = 14,
    Tatami = 15,
    Grass = 16,
    Gravel = 17,
    Sand = 18,
    Dirt = 19,
    Mulch = 20,
    Soil = 21,
    Snow = 22,
    Ice = 23,
    Cobblestone = 24,
    Asphalt = 25,
    WoodDeck = 26,
    StonePaver = 27,
    Mud = 28,
    Moss = 29,
    WetStone = 30,
    ShallowWater = 31
}

public enum CharacterAcousticClass
{
    CraftedStandardA = 0,
    CraftedStandardAA = 1,
    ClassicWhite = 2,
    BabylonianIsolated = 3
}

[Flags]
public enum SurfacePhysicsFlags : uint
{
    None = 0,
    Indoor = 1u << 0,
    Outdoor = 1u << 1,
    Granular = 1u << 2,
    LowFriction = 1u << 3,
    HollowBody = 1u << 4,
    FluidCoupled = 1u << 5,
    Metallic = 1u << 6
}

public sealed record SurfaceMaterialSpec(
    SurfaceSubstrateId Id,
    string Name,
    double DensityKgM3,
    double YoungsModulusPa,
    double PoissonRatio,
    double LossFactorEta,
    double Absorption1kHz,
    double KineticFrictionMu,
    double GrainDiameterM,
    double FundamentalHz,
    double[] ModalRatios,
    SurfacePhysicsFlags Flags);

public sealed record ModalVoiceSpec(double FrequencyHz, double DecaySeconds, double Gain, double QFactor);

public sealed record LimbTouchdownPhase(
    double OnsetDelaySeconds,
    double PeakForceNewtons,
    double HertzContactSeconds,
    double EnergyJoules,
    double TransientGain,
    double TransientCutoffHz,
    IReadOnlyList<ModalVoiceSpec> Modes);

public sealed record SkidShearProfile(
    bool Active,
    double DurationSeconds,
    double SlipDistanceMeters,
    double ShearForceNewtons,
    double BandpassCenterHz,
    double BandpassQ,
    double Gain);

public sealed record LandingAcousticPlan(
    bool Valid,
    bool BabylonianBlocked,
    SurfaceSubstrateId SurfaceId,
    double LongitudinalWaveSpeedMps,
    double AcousticImpedanceRayl,
    double EnergyTransmissionCoeff,
    double EffectiveModulusPa,
    LimbTouchdownPhase Forelimb,
    LimbTouchdownPhase Hindlimb,
    SkidShearProfile Skid);

public static class SurfaceImpactAcousticsBridge
{
    public const double HoofImpedanceRayl = 3.28e6;
    public const double PawYoungsModulusPa = 4.5e7;
    public const double PawPoissonRatio = 0.42;
    public const double GravityMps2 = 9.80665;
    public const double ForelimbMassShare = 0.62;
    public const double HindlimbMassShare = 0.38;

    private static readonly IReadOnlyDictionary<SurfaceSubstrateId, SurfaceMaterialSpec> Catalog =
        new Dictionary<SurfaceSubstrateId, SurfaceMaterialSpec>
        {
            [SurfaceSubstrateId.Marble] = new(SurfaceSubstrateId.Marble, "marble", 2710, 5.5e10, 0.25, 0.0045, 0.01, 0.16, 0.0, 420, new[] { 1.0, 2.31, 3.74, 5.19 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.LowFriction),
            [SurfaceSubstrateId.Hardwood] = new(SurfaceSubstrateId.Hardwood, "hardwood", 740, 1.15e10, 0.34, 0.022, 0.08, 0.42, 0.0, 185, new[] { 1.0, 1.92, 3.18, 4.65 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.HollowBody),
            [SurfaceSubstrateId.CeramicTile] = new(SurfaceSubstrateId.CeramicTile, "ceramic_tile", 2350, 6.2e10, 0.22, 0.0055, 0.02, 0.19, 0.0, 510, new[] { 1.0, 2.18, 3.55, 4.92 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.LowFriction),
            [SurfaceSubstrateId.Linoleum] = new(SurfaceSubstrateId.Linoleum, "linoleum", 1250, 1.8e9, 0.39, 0.068, 0.06, 0.38, 0.0, 240, new[] { 1.0, 1.76, 2.84, 4.10 }, SurfacePhysicsFlags.Indoor),
            [SurfaceSubstrateId.Carpet] = new(SurfaceSubstrateId.Carpet, "carpet", 260, 4.2e6, 0.45, 0.340, 0.58, 0.82, 0.0, 92, new[] { 1.0, 1.54, 2.22, 3.05 }, SurfacePhysicsFlags.Indoor),
            [SurfaceSubstrateId.Terrazzo] = new(SurfaceSubstrateId.Terrazzo, "terrazzo", 2520, 4.8e10, 0.23, 0.0065, 0.02, 0.24, 0.0, 390, new[] { 1.0, 2.27, 3.68, 5.12 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.LowFriction),
            [SurfaceSubstrateId.Slate] = new(SurfaceSubstrateId.Slate, "slate", 2780, 6.4e10, 0.24, 0.0072, 0.02, 0.31, 0.0, 365, new[] { 1.0, 2.22, 3.60, 4.98 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.Outdoor),
            [SurfaceSubstrateId.Concrete] = new(SurfaceSubstrateId.Concrete, "concrete", 2400, 3.2e10, 0.20, 0.016, 0.03, 0.68, 0.0, 290, new[] { 1.0, 2.09, 3.41, 4.80 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.Outdoor),
            [SurfaceSubstrateId.Brick] = new(SurfaceSubstrateId.Brick, "brick", 1920, 1.7e10, 0.21, 0.024, 0.05, 0.72, 0.0, 310, new[] { 1.0, 2.04, 3.30, 4.62 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.Outdoor),
            [SurfaceSubstrateId.Glass] = new(SurfaceSubstrateId.Glass, "glass", 2500, 7.0e10, 0.22, 0.0018, 0.01, 0.15, 0.0, 640, new[] { 1.0, 2.41, 3.92, 5.64 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.LowFriction),
            [SurfaceSubstrateId.MetalGrate] = new(SurfaceSubstrateId.MetalGrate, "metal_grate", 7850, 2.0e11, 0.29, 0.0022, 0.02, 0.56, 0.0, 480, new[] { 1.0, 2.75, 4.38, 6.14 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.Metallic | SurfacePhysicsFlags.HollowBody),
            [SurfaceSubstrateId.SteelDeck] = new(SurfaceSubstrateId.SteelDeck, "steel_deck", 7850, 2.05e11, 0.29, 0.0028, 0.02, 0.44, 0.0, 330, new[] { 1.0, 2.58, 4.11, 5.88 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.Metallic | SurfacePhysicsFlags.HollowBody),
            [SurfaceSubstrateId.RubberMat] = new(SurfaceSubstrateId.RubberMat, "rubber_mat", 1140, 1.8e7, 0.48, 0.210, 0.28, 0.92, 0.0, 115, new[] { 1.0, 1.61, 2.38, 3.24 }, SurfacePhysicsFlags.Indoor),
            [SurfaceSubstrateId.Cork] = new(SurfaceSubstrateId.Cork, "cork", 240, 2.5e7, 0.08, 0.165, 0.34, 0.62, 0.0, 148, new[] { 1.0, 1.68, 2.52, 3.46 }, SurfacePhysicsFlags.Indoor),
            [SurfaceSubstrateId.Bamboo] = new(SurfaceSubstrateId.Bamboo, "bamboo", 680, 1.5e10, 0.32, 0.019, 0.07, 0.39, 0.0, 225, new[] { 1.0, 1.98, 3.27, 4.74 }, SurfacePhysicsFlags.Indoor | SurfacePhysicsFlags.HollowBody),
            [SurfaceSubstrateId.Tatami] = new(SurfaceSubstrateId.Tatami, "tatami", 320, 1.4e7, 0.36, 0.245, 0.46, 0.64, 0.0, 112, new[] { 1.0, 1.59, 2.33, 3.19 }, SurfacePhysicsFlags.Indoor),
            [SurfaceSubstrateId.Grass] = new(SurfaceSubstrateId.Grass, "grass", 420, 8.5e6, 0.40, 0.310, 0.62, 0.74, 0.002, 98, new[] { 1.0, 1.52, 2.18, 2.94 }, SurfacePhysicsFlags.Outdoor),
            [SurfaceSubstrateId.Gravel] = new(SurfaceSubstrateId.Gravel, "gravel", 1680, 2.4e8, 0.28, 0.145, 0.36, 0.61, 0.014, 260, new[] { 1.0, 1.88, 2.96, 4.21 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.Granular),
            [SurfaceSubstrateId.Sand] = new(SurfaceSubstrateId.Sand, "sand", 1580, 6.5e7, 0.31, 0.260, 0.48, 0.54, 0.0005, 134, new[] { 1.0, 1.64, 2.42, 3.31 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.Granular),
            [SurfaceSubstrateId.Dirt] = new(SurfaceSubstrateId.Dirt, "dirt", 1480, 9.2e7, 0.32, 0.215, 0.42, 0.66, 0.0012, 152, new[] { 1.0, 1.70, 2.55, 3.58 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.Granular),
            [SurfaceSubstrateId.Mulch] = new(SurfaceSubstrateId.Mulch, "mulch", 460, 1.2e7, 0.35, 0.295, 0.56, 0.69, 0.022, 126, new[] { 1.0, 1.63, 2.44, 3.37 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.Granular),
            [SurfaceSubstrateId.Soil] = new(SurfaceSubstrateId.Soil, "soil", 1360, 5.4e7, 0.34, 0.255, 0.49, 0.71, 0.0008, 130, new[] { 1.0, 1.66, 2.48, 3.41 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.Granular),
            [SurfaceSubstrateId.Snow] = new(SurfaceSubstrateId.Snow, "snow", 310, 5.2e6, 0.26, 0.380, 0.78, 0.22, 0.0018, 86, new[] { 1.0, 1.48, 2.11, 2.86 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.Granular | SurfacePhysicsFlags.LowFriction),
            [SurfaceSubstrateId.Ice] = new(SurfaceSubstrateId.Ice, "ice", 917, 9.1e9, 0.33, 0.0095, 0.03, 0.07, 0.0, 445, new[] { 1.0, 2.34, 3.81, 5.33 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.LowFriction),
            [SurfaceSubstrateId.Cobblestone] = new(SurfaceSubstrateId.Cobblestone, "cobblestone", 2580, 4.4e10, 0.24, 0.011, 0.04, 0.64, 0.0, 340, new[] { 1.0, 2.14, 3.49, 4.86 }, SurfacePhysicsFlags.Outdoor),
            [SurfaceSubstrateId.Asphalt] = new(SurfaceSubstrateId.Asphalt, "asphalt", 2320, 1.1e10, 0.30, 0.042, 0.06, 0.78, 0.0, 245, new[] { 1.0, 1.95, 3.12, 4.44 }, SurfacePhysicsFlags.Outdoor),
            [SurfaceSubstrateId.WoodDeck] = new(SurfaceSubstrateId.WoodDeck, "wood_deck", 620, 9.8e9, 0.35, 0.028, 0.11, 0.51, 0.0, 162, new[] { 1.0, 1.86, 3.04, 4.42 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.HollowBody),
            [SurfaceSubstrateId.StonePaver] = new(SurfaceSubstrateId.StonePaver, "stone_paver", 2480, 3.9e10, 0.23, 0.013, 0.04, 0.67, 0.0, 355, new[] { 1.0, 2.16, 3.52, 4.91 }, SurfacePhysicsFlags.Outdoor),
            [SurfaceSubstrateId.Mud] = new(SurfaceSubstrateId.Mud, "mud", 1720, 3.1e6, 0.46, 0.420, 0.54, 0.29, 0.0002, 82, new[] { 1.0, 1.44, 2.02, 2.74 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.FluidCoupled | SurfacePhysicsFlags.LowFriction),
            [SurfaceSubstrateId.Moss] = new(SurfaceSubstrateId.Moss, "moss", 290, 3.6e6, 0.41, 0.360, 0.72, 0.58, 0.0, 88, new[] { 1.0, 1.49, 2.14, 2.89 }, SurfacePhysicsFlags.Outdoor),
            [SurfaceSubstrateId.WetStone] = new(SurfaceSubstrateId.WetStone, "wet_stone", 2640, 5.1e10, 0.24, 0.0085, 0.02, 0.21, 0.0, 385, new[] { 1.0, 2.24, 3.64, 5.06 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.LowFriction | SurfacePhysicsFlags.FluidCoupled),
            [SurfaceSubstrateId.ShallowWater] = new(SurfaceSubstrateId.ShallowWater, "shallow_water", 998, 2.2e9, 0.49, 0.480, 0.12, 0.18, 0.0, 210, new[] { 1.0, 1.72, 2.68, 3.85 }, SurfacePhysicsFlags.Outdoor | SurfacePhysicsFlags.FluidCoupled | SurfacePhysicsFlags.LowFriction)
        };

    [DllImport("pra_surface_impact_acoustics", CallingConvention = CallingConvention.Cdecl)]
    public static extern double pra_sia_impedance_transmission(double z1Rayl, double z2Rayl);

    public static SurfaceMaterialSpec GetMaterial(SurfaceSubstrateId id)
        => Catalog.TryGetValue(id, out var spec) ? spec : Catalog[SurfaceSubstrateId.Hardwood];

    public static double ComputeLongitudinalSpeed(SurfaceMaterialSpec mat)
    {
        double nu = Math.Clamp(mat.PoissonRatio, 0.0, 0.495);
        double factor = (1.0 - nu) / ((1.0 + nu) * (1.0 - 2.0 * nu));
        return Math.Clamp(Math.Sqrt(mat.YoungsModulusPa * factor / mat.DensityKgM3), 45.0, 6800.0);
    }

    public static double ComputeAcousticImpedance(SurfaceMaterialSpec mat)
        => mat.DensityKgM3 * ComputeLongitudinalSpeed(mat);

    public static double ComputeImpedanceTransmission(double z1, double z2)
    {
        if (!double.IsFinite(z1) || !double.IsFinite(z2) || z1 <= 0.0 || z2 <= 0.0) return 0.0;
        double s = z1 + z2;
        return Math.Clamp((4.0 * z1 * z2) / (s * s), 0.0, 1.0);
    }

    public static double ComputeEffectiveModulus(double eSurface, double nuSurface)
    {
        double es = Math.Clamp(eSurface, 1.0e5, 5.0e11);
        double nus = Math.Clamp(nuSurface, 0.0, 0.495);
        double inv = ((1.0 - PawPoissonRatio * PawPoissonRatio) / PawYoungsModulusPa) +
                     ((1.0 - nus * nus) / es);
        return inv <= 1.0e-15 ? PawYoungsModulusPa : 1.0 / inv;
    }

    public static double ComputeHertzContactTime(double massKg, double vVertMps, double pawRadiusM, double eStarPa)
    {
        double m = Math.Clamp(massKg, 2.0, 250.0);
        double v = Math.Clamp(Math.Abs(vVertMps), 0.15, 20.0);
        double r = Math.Clamp(pawRadiusM, 0.015, 0.12);
        double e = Math.Clamp(eStarPa, 1.0e5, 1.0e11);
        return Math.Clamp(2.87 * Math.Pow((m * m) / (r * e * e * v), 0.2), 0.0015, 0.045);
    }

    public static LandingAcousticPlan SolveLanding(
        SurfaceSubstrateId surfaceId,
        CharacterAcousticClass characterClass,
        double totalMassKg,
        double verticalSpeedMps,
        double horizontalSpeedMps,
        double pawRadiusM = 0.036,
        double wetness = 0.0)
    {
        if (characterClass == CharacterAcousticClass.BabylonianIsolated)
        {
            var emptyPhase = new LimbTouchdownPhase(0, 0, 0, 0, 0, 0, Array.Empty<ModalVoiceSpec>());
            return new LandingAcousticPlan(false, true, surfaceId, 0, 0, 0, 0, emptyPhase, emptyPhase,
                new SkidShearProfile(false, 0, 0, 0, 0, 0, 0));
        }

        var mat = GetMaterial(surfaceId);
        double mass = Math.Clamp(totalMassKg, 8.0, 180.0);
        double vVert = Math.Clamp(Math.Abs(verticalSpeedMps), 0.25, 14.0);
        double vHoriz = Math.Clamp(Math.Abs(horizontalSpeedMps), 0.0, 16.0);
        double wet = Math.Clamp(wetness, 0.0, 1.0);

        double cLong = ComputeLongitudinalSpeed(mat);
        double zRayl = mat.DensityKgM3 * cLong;
        double tCoeff = ComputeImpedanceTransmission(HoofImpedanceRayl, zRayl);
        double eStar = ComputeEffectiveModulus(mat.YoungsModulusPa, mat.PoissonRatio);

        double speedFactor = Math.Clamp(1.0 - (vHoriz / 18.0), 0.35, 1.0);
        double hindDelay = Math.Clamp(0.032 + 0.056 * speedFactor, 0.032, 0.088);

        var fore = BuildPhase(mat, mass * ForelimbMassShare, vVert, pawRadiusM, eStar, tCoeff, 0.0, wet);
        var hind = BuildPhase(mat, mass * HindlimbMassShare, vVert * 0.92, pawRadiusM, eStar, tCoeff, hindDelay, wet);

        double muEff = Math.Clamp(mat.KineticFrictionMu * (1.0 - 0.38 * wet), 0.04, 0.98);
        SkidShearProfile skid = new(false, 0, 0, 0, 0, 0, 0);
        if (vHoriz >= 1.4 && (muEff < 0.34 || mat.Flags.HasFlag(SurfacePhysicsFlags.LowFriction)))
        {
            double decel = muEff * GravityMps2;
            double slipT = Math.Clamp((vHoriz * 0.28) / (decel + 0.5), 0.035, 0.42);
            skid = new SkidShearProfile(
                true,
                slipT,
                0.5 * decel * slipT * slipT,
                muEff * mass * GravityMps2,
                Math.Clamp(1150.0 + 1850.0 * (1.0 - muEff), 900.0, 3800.0),
                mat.Id == SurfaceSubstrateId.Ice ? 4.8 : 2.6,
                Math.Clamp((vHoriz / 10.0) * (0.45 - muEff) * 1.4, 0.04, 0.55));
        }

        return new LandingAcousticPlan(true, false, mat.Id, cLong, zRayl, tCoeff, eStar, fore, hind, skid);
    }

    private static LimbTouchdownPhase BuildPhase(
        SurfaceMaterialSpec mat,
        double limbMassKg,
        double vVert,
        double radiusM,
        double eStar,
        double transmissionT,
        double onsetDelayS,
        double wetness)
    {
        double tau = ComputeHertzContactTime(limbMassKg, vVert, radiusM, eStar);
        double energy = 0.5 * limbMassKg * vVert * vVert;
        double peakForce = (Math.PI * limbMassKg * vVert) / (2.0 * tau);
        double hardness = Math.Clamp(Math.Log10(mat.YoungsModulusPa / 1.0e6) / 5.5, 0.08, 1.0);
        double transientGain = Math.Clamp(Math.Sqrt(energy / 180.0) * (0.35 + 0.65 * transmissionT), 0.05, 1.0);
        double cutoff = Math.Clamp((0.65 / tau) * (0.65 + 1.15 * hardness) * (1.0 - 0.18 * wetness), 240.0, 9200.0);

        var modes = new ModalVoiceSpec[mat.ModalRatios.Length];
        for (int i = 0; i < mat.ModalRatios.Length; i++)
        {
            double fHz = Math.Clamp(mat.FundamentalHz * mat.ModalRatios[i] * (1.0 - 0.04 * wetness), 48.0, 11500.0);
            double etaEff = Math.Clamp(mat.LossFactorEta * (1.0 + 0.35 * i + 0.25 * wetness), 0.0015, 0.75);
            double q = Math.Clamp(1.0 / etaEff, 1.4, 320.0);
            double decay = Math.Clamp(2.2 / (fHz * etaEff), 0.012, 0.68);
            double weight = (1.0 / (1.0 + 0.55 * i)) * (1.0 - 0.55 * mat.Absorption1kHz);
            if (mat.Flags.HasFlag(SurfacePhysicsFlags.HollowBody) && i == 0) weight *= 1.32;
            modes[i] = new ModalVoiceSpec(fHz, decay, Math.Clamp(transientGain * weight * 0.62, 0.005, 0.85), q);
        }

        return new LimbTouchdownPhase(onsetDelayS, peakForce, tau, energy, transientGain, cutoff, modes);
    }
}
