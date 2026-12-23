// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.Characters.Poodles.BarkRouter
{
    public enum BarkCharacterId
    {
        Unknown = 0,
        Abigay = 1,
        AnninneAmelia = 2,
        Dymond = 3,
        Abigail = 4,
        ClassicWhiteA = 5,
        ClassicWhiteAA = 6,
        OlgaOlivia = 7,
        Chloe = 8
    }

    public enum BarkSynthesisPath
    {
        RejectedZeroFallback = 0,
        BowStandard = 1,
        ClassicA = 2,
        ClassicAA = 3,
        BabylonianIsolated = 4
    }

    public readonly record struct BarkRouteSpec(
        BarkSynthesisPath Path,
        double CarrierHz,
        double PeakGain,
        double EchoTap1Ms,
        double EchoTap2Ms,
        bool AllowBowToggle);

    public static class StandardizedBarkRouter
    {
        public static BarkRouteSpec Resolve(BarkCharacterId id, bool userPrefersClassic) => id switch
        {
            BarkCharacterId.Abigay => new(userPrefersClassic ? BarkSynthesisPath.ClassicA : BarkSynthesisPath.BowStandard, 685.0, 0.5125, 150.0, 300.0, true),
            BarkCharacterId.AnninneAmelia => new(userPrefersClassic ? BarkSynthesisPath.ClassicA : BarkSynthesisPath.BowStandard, 650.0, 0.5000, 120.0, 250.0, true),
            BarkCharacterId.Dymond => new(userPrefersClassic ? BarkSynthesisPath.ClassicAA : BarkSynthesisPath.BowStandard, 590.0, 0.5000, 150.0, 300.0, true),
            BarkCharacterId.Abigail => new(userPrefersClassic ? BarkSynthesisPath.ClassicAA : BarkSynthesisPath.BowStandard, 715.0, 0.5000, 150.0, 300.0, true),
            BarkCharacterId.ClassicWhiteA => new(BarkSynthesisPath.ClassicA, 640.0, 0.5000, 150.0, 300.0, false),
            BarkCharacterId.ClassicWhiteAA => new(BarkSynthesisPath.ClassicAA, 610.0, 0.5000, 150.0, 300.0, false),
            BarkCharacterId.OlgaOlivia or BarkCharacterId.Chloe => new(BarkSynthesisPath.BabylonianIsolated, 0.0, 0.0, 0.0, 0.0, false),
            _ => new(BarkSynthesisPath.RejectedZeroFallback, 0.0, 0.0, 0.0, 0.0, false),
        };
    }
}
