// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.disambiguation;

import java.util.Locale;

public final class ClassicPoodleDisambiguator {
    public enum PoodleToken {
        UNRESOLVED, ABIGAY_ROSE_KONE, ANNINNE_AMELIA, DYMOND_DAISY, ABIGAIL_MARIGOLD,
        CLASSIC_WHITE_A, CLASSIC_WHITE_AA, GENERIC_SMALL, GENERIC_YELLOW
    }

    public enum BarkRule { NONE, BOW_TOGGLEABLE, CLASSIC_A_LOCKED, CLASSIC_AA_LOCKED, GENERIC_SYNTH }

    public record IdentityProfile(PoodleToken token, BarkRule rule, double gallopMs, double petGain, boolean allowBow) {}

    public static PoodleToken disambiguate(String slug) {
        if (slug == null) return PoodleToken.UNRESOLVED;
        String norm = slug.trim().toLowerCase(Locale.ROOT).replace('-', '_').replace(' ', '_');
        return switch (norm) {
            case "abigay_rose_kone", "abigay" -> PoodleToken.ABIGAY_ROSE_KONE;
            case "anninne_amelia_rose_julisus", "anninne_amelia" -> PoodleToken.ANNINNE_AMELIA;
            case "dymond_daisy_qin_reynolds", "dymond" -> PoodleToken.DYMOND_DAISY;
            case "abigail_marigold_kenyatta", "abigail" -> PoodleToken.ABIGAIL_MARIGOLD;
            case "classic_white_a", "classic_white_poodle" -> PoodleToken.CLASSIC_WHITE_A;
            case "classic_white_aa" -> PoodleToken.CLASSIC_WHITE_AA;
            case "generic_small", "small_poodle" -> PoodleToken.GENERIC_SMALL;
            case "generic_yellow", "yellow_poodle" -> PoodleToken.GENERIC_YELLOW;
            default -> PoodleToken.UNRESOLVED;
        };
    }

    public static IdentityProfile resolve(PoodleToken token) {
        return switch (token) {
            case ABIGAY_ROSE_KONE -> new IdentityProfile(token, BarkRule.BOW_TOGGLEABLE, 400.0, 1.040, true);
            case ANNINNE_AMELIA -> new IdentityProfile(token, BarkRule.BOW_TOGGLEABLE, 400.0, 1.040, true);
            case DYMOND_DAISY -> new IdentityProfile(token, BarkRule.BOW_TOGGLEABLE, 400.0, 1.040, true);
            case ABIGAIL_MARIGOLD -> new IdentityProfile(token, BarkRule.BOW_TOGGLEABLE, 300.0, 1.050, true);
            case CLASSIC_WHITE_A -> new IdentityProfile(token, BarkRule.CLASSIC_A_LOCKED, 400.0, 1.000, false);
            case CLASSIC_WHITE_AA -> new IdentityProfile(token, BarkRule.CLASSIC_AA_LOCKED, 300.0, 1.000, false);
            case GENERIC_SMALL -> new IdentityProfile(token, BarkRule.GENERIC_SYNTH, 380.0, 1.000, false);
            case GENERIC_YELLOW -> new IdentityProfile(token, BarkRule.GENERIC_SYNTH, 410.0, 1.000, false);
            case UNRESOLVED -> new IdentityProfile(PoodleToken.UNRESOLVED, BarkRule.NONE, 0.0, 0.0, false);
        };
    }
}
