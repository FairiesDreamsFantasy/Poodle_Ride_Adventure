// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (C# 12)

using System;

namespace PoodleRideAdventure.SystemAI.ZeroFallbackRegistry
{
    public enum CharacterId
    {
        None = 0,
        Abigay = 1,
        AnninneAmelia = 2,
        Dymond = 3,
        Abigail = 4,
        ClassicWhiteA = 5,
        ClassicWhiteAA = 6,
        OlgaOlivia = 7,
        Priscilla = 8
    }

    public enum Lineage
    {
        CraftedPrimary = 1,
        CraftedAlly = 2,
        ClassicWhite = 3,
        Babylonian = 4
    }

    public enum BarkPreference
    {
        DefaultBow = 0,
        Classic = 1
    }

    public enum BarkRoute
    {
        Invalid = 0,
        Bow = 1,
        ClassicA = 2,
        ClassicAA = 3,
        Babylonian = 4
    }

    public enum NoseStandard
    {
        WarmDry = 1,
        ColdWet = 2,
        None = 3
    }

    public readonly record struct CharacterProfile(
        CharacterId CharId,
        Lineage Lineage,
        NoseStandard NoseStandard,
        double MainYipGain,
        double PettingGain,
        double GallopStepMs,
        double EchoDelay1Ms,
        double EchoDelay2Ms,
        double BowPitchScale,
        double TailAngleDeg,
        bool HeadLockedToPoodle,
        bool UsesCraftedJump,
        bool UsesElegantGallop,
        bool Uses16UnitStep,
        bool IsBabylonian,
        bool AllowsBowBark,
        BarkRoute ClassicBarkRoute);

    public readonly record struct BarkResolution(
        bool Ok,
        BarkRoute Route,
        double PitchScale,
        double EchoDelay1Ms,
        double EchoDelay2Ms,
        bool BabylonianIsolated);

    public readonly record struct RegistryAuditReport(
        bool AllInvariantsValid,
        int CraftedCount,
        int ClassicCount,
        int BabylonianCount,
        ulong ScientificChecksum);

    public static class ZeroFallbackRegistry
    {
        private static ulong FnvMix(ulong h, ulong v) => (h ^ v) * 1099511628211UL;

        public static CharacterProfile? Lookup(CharacterId id) => id switch
        {
            CharacterId.Abigay => new CharacterProfile(
                id, Lineage.CraftedPrimary, NoseStandard.WarmDry,
                0.5125, 1.040, 400.0, 150.0, 300.0, 1.000, 38.0,
                true, true, true, true, false, true, BarkRoute.ClassicA),
            CharacterId.AnninneAmelia => new CharacterProfile(
                id, Lineage.CraftedPrimary, NoseStandard.WarmDry,
                0.5000, 1.040, 400.0, 120.0, 250.0, 1.065, 45.0,
                true, true, true, true, false, true, BarkRoute.ClassicA),
            CharacterId.Dymond => new CharacterProfile(
                id, Lineage.CraftedPrimary, NoseStandard.WarmDry,
                0.5000, 1.040, 400.0, 150.0, 300.0, 0.940, 40.0,
                true, true, true, true, false, true, BarkRoute.ClassicAA),
            CharacterId.Abigail => new CharacterProfile(
                id, Lineage.CraftedAlly, NoseStandard.WarmDry,
                0.5000, 1.050, 300.0, 150.0, 300.0, 1.115, 42.0,
                true, true, true, true, false, true, BarkRoute.ClassicA),
            CharacterId.ClassicWhiteA => new CharacterProfile(
                id, Lineage.ClassicWhite, NoseStandard.WarmDry,
                0.5000, 1.000, 400.0, 150.0, 300.0, 1.000, 35.0,
                true, true, true, true, false, false, BarkRoute.ClassicA),
            CharacterId.ClassicWhiteAA => new CharacterProfile(
                id, Lineage.ClassicWhite, NoseStandard.WarmDry,
                0.5000, 1.000, 300.0, 150.0, 300.0, 1.000, 35.0,
                true, true, true, true, false, false, BarkRoute.ClassicAA),
            CharacterId.OlgaOlivia => new CharacterProfile(
                id, Lineage.Babylonian, NoseStandard.ColdWet,
                0.0, 0.720, 0.0, 0.0, 0.0, 0.0, 0.0,
                false, false, false, false, true, false, BarkRoute.Babylonian),
            CharacterId.Priscilla => new CharacterProfile(
                id, Lineage.Babylonian, NoseStandard.None,
                0.0, 0.650, 0.0, 0.0, 0.0, 0.0, 0.0,
                false, false, false, false, true, false, BarkRoute.Babylonian),
            _ => null
        };

        public static BarkResolution ResolveBark(CharacterId id, BarkPreference pref)
        {
            var prof = Lookup(id);
            if (prof is null)
            {
                return new BarkResolution(false, BarkRoute.Invalid, 0.0, 0.0, 0.0, false);
            }
            var p = prof.Value;
            if (p.IsBabylonian)
            {
                return new BarkResolution(true, BarkRoute.Babylonian, 0.0, 0.0, 0.0, true);
            }
            if (p.Lineage == Lineage.ClassicWhite)
            {
                return new BarkResolution(true, p.ClassicBarkRoute, p.BowPitchScale, p.EchoDelay1Ms, p.EchoDelay2Ms, false);
            }
            var route = pref == BarkPreference.Classic ? p.ClassicBarkRoute : BarkRoute.Bow;
            return new BarkResolution(true, route, p.BowPitchScale, p.EchoDelay1Ms, p.EchoDelay2Ms, false);
        }

        public static bool CanUseCraftedJump(CharacterId id) =>
            Lookup(id) is { UsesCraftedJump: true, IsBabylonian: false };

        public static bool CanUseElegantGallop(CharacterId id) =>
            Lookup(id) is { UsesElegantGallop: true, Uses16UnitStep: true, IsBabylonian: false };

        public static bool ValidateSkyRampWidth(double widthFeet) => Math.Abs(widthFeet - 19.5) <= 1e-6;
        public static bool ValidateAbigayYipGain(double gain) => Math.Abs(gain - 0.5125) <= 1e-6;

        public static bool ValidatePettingGain(CharacterId id, double gain) =>
            Lookup(id) is { } p && Math.Abs(gain - p.PettingGain) <= 1e-6;

        public static ulong ComputeChecksum(CharacterProfile p)
        {
            ulong h = 14695981039346656037UL;
            h = FnvMix(h, (ulong)p.CharId);
            h = FnvMix(h, (ulong)p.Lineage);
            h = FnvMix(h, (ulong)p.NoseStandard);
            h = FnvMix(h, unchecked((ulong)BitConverter.DoubleToInt64Bits(p.MainYipGain)));
            h = FnvMix(h, unchecked((ulong)BitConverter.DoubleToInt64Bits(p.PettingGain)));
            h = FnvMix(h, unchecked((ulong)BitConverter.DoubleToInt64Bits(p.GallopStepMs)));
            h = FnvMix(h, unchecked((ulong)BitConverter.DoubleToInt64Bits(p.EchoDelay1Ms)));
            h = FnvMix(h, unchecked((ulong)BitConverter.DoubleToInt64Bits(p.EchoDelay2Ms)));
            h = FnvMix(h, unchecked((ulong)BitConverter.DoubleToInt64Bits(p.BowPitchScale)));
            h = FnvMix(h, unchecked((ulong)BitConverter.DoubleToInt64Bits(p.TailAngleDeg)));
            h = FnvMix(h, p.UsesCraftedJump ? 1UL : 0UL);
            h = FnvMix(h, p.IsBabylonian ? 1UL : 0UL);
            return h;
        }

        public static RegistryAuditReport AuditAll()
        {
            bool valid = true;
            int crafted = 0, classic = 0, babylonian = 0;
            ulong h = 14695981039346656037UL;
            CharacterId[] roster =
            {
                CharacterId.Abigay, CharacterId.AnninneAmelia, CharacterId.Dymond, CharacterId.Abigail,
                CharacterId.ClassicWhiteA, CharacterId.ClassicWhiteAA, CharacterId.OlgaOlivia, CharacterId.Priscilla
            };
            foreach (var id in roster)
            {
                var prof = Lookup(id);
                if (prof is null) { valid = false; continue; }
                var p = prof.Value;
                h = FnvMix(h, ComputeChecksum(p));
                if (p.Lineage is Lineage.CraftedPrimary or Lineage.CraftedAlly)
                {
                    crafted++;
                    if (p.NoseStandard != NoseStandard.WarmDry || !p.HeadLockedToPoodle || !p.AllowsBowBark)
                        valid = false;
                }
                else if (p.Lineage == Lineage.ClassicWhite)
                {
                    classic++;
                    var br = ResolveBark(id, BarkPreference.DefaultBow);
                    if (p.AllowsBowBark || br.Route == BarkRoute.Bow) valid = false;
                }
                else if (p.Lineage == Lineage.Babylonian)
                {
                    babylonian++;
                    if (p.UsesCraftedJump || p.UsesElegantGallop || p.Uses16UnitStep || p.AllowsBowBark)
                        valid = false;
                }
            }
            if (Lookup(CharacterId.None) is not null) valid = false;
            return new RegistryAuditReport(valid, crafted, classic, babylonian, h);
        }
    }
}
