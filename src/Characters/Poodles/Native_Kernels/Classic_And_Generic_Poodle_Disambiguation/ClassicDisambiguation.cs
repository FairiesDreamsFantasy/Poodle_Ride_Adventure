// SPDX-License-Identifier: GPL-3.0-or-later
namespace PoodleRideAdventure.Characters.Poodles.Disambiguation
{
    public enum PoodleToken
    {
        Unresolved = 0,
        AbigayRoseKone = 1,
        AnninneAmelia = 2,
        DymondDaisy = 3,
        AbigailMarigold = 4,
        ClassicWhiteA = 5,
        ClassicWhiteAA = 6,
        GenericSmall = 7,
        GenericYellow = 8
    }

    public enum BarkRule { None = 0, BowToggleable = 1, ClassicALocked = 2, ClassicAALocked = 3, GenericSynth = 4 }

    public readonly record struct PoodleIdentityProfile(
        PoodleToken Token,
        BarkRule Rule,
        double GallopPeriodMs,
        double PettingGain,
        bool AllowBowSynthesis);

    public static class ClassicDisambiguator
    {
        public static PoodleToken Disambiguate(string? slug) =>
            (slug ?? string.Empty).Trim().ToLowerInvariant().Replace('-', '_').Replace(' ', '_') switch
            {
                "abigay_rose_kone" or "abigay" => PoodleToken.AbigayRoseKone,
                "anninne_amelia_rose_julisus" or "anninne_amelia" => PoodleToken.AnninneAmelia,
                "dymond_daisy_qin_reynolds" or "dymond" => PoodleToken.DymondDaisy,
                "abigail_marigold_kenyatta" or "abigail" => PoodleToken.AbigailMarigold,
                "classic_white_a" or "classic_white_poodle" => PoodleToken.ClassicWhiteA,
                "classic_white_aa" => PoodleToken.ClassicWhiteAA,
                "generic_small" or "small_poodle" => PoodleToken.GenericSmall,
                "generic_yellow" or "yellow_poodle" => PoodleToken.GenericYellow,
                _ => PoodleToken.Unresolved
            };

        public static PoodleIdentityProfile Resolve(PoodleToken t) => t switch
        {
            PoodleToken.AbigayRoseKone => new(t, BarkRule.BowToggleable, 400.0, 1.040, true),
            PoodleToken.AnninneAmelia => new(t, BarkRule.BowToggleable, 400.0, 1.040, true),
            PoodleToken.DymondDaisy => new(t, BarkRule.BowToggleable, 400.0, 1.040, true),
            PoodleToken.AbigailMarigold => new(t, BarkRule.BowToggleable, 300.0, 1.050, true),
            PoodleToken.ClassicWhiteA => new(t, BarkRule.ClassicALocked, 400.0, 1.000, false),
            PoodleToken.ClassicWhiteAA => new(t, BarkRule.ClassicAALocked, 300.0, 1.000, false),
            PoodleToken.GenericSmall => new(t, BarkRule.GenericSynth, 380.0, 1.000, false),
            PoodleToken.GenericYellow => new(t, BarkRule.GenericSynth, 410.0, 1.000, false),
            _ => new(PoodleToken.Unresolved, BarkRule.None, 0.0, 0.0, false)
        };
    }
}
