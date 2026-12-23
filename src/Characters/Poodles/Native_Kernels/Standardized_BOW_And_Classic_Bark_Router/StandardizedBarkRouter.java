// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.bark;

public final class StandardizedBarkRouter {
    public enum CharacterId {
        UNKNOWN,
        ABIGAY,
        ANNINNE_AMELIA,
        DYMOND,
        ABIGAIL,
        CLASSIC_WHITE_A,
        CLASSIC_WHITE_AA,
        OLGA_OLIVIA,
        CHLOE
    }

    public enum SynthesisPath {
        REJECTED_ZERO_FALLBACK,
        BOW_STANDARD,
        CLASSIC_A,
        CLASSIC_AA,
        BABYLONIAN_ISOLATED
    }

    public record RouteSpec(
        SynthesisPath path,
        double carrierHz,
        double peakGain,
        double echoTap1Ms,
        double echoTap2Ms,
        boolean allowBowToggle
    ) {}

    public static RouteSpec resolve(CharacterId id, boolean preferClassic) {
        return switch (id) {
            case ABIGAY -> new RouteSpec(
                preferClassic ? SynthesisPath.CLASSIC_A : SynthesisPath.BOW_STANDARD,
                685.0, 0.5125, 150.0, 300.0, true);
            case ANNINNE_AMELIA -> new RouteSpec(
                preferClassic ? SynthesisPath.CLASSIC_A : SynthesisPath.BOW_STANDARD,
                650.0, 0.5000, 120.0, 250.0, true);
            case DYMOND -> new RouteSpec(
                preferClassic ? SynthesisPath.CLASSIC_AA : SynthesisPath.BOW_STANDARD,
                590.0, 0.5000, 150.0, 300.0, true);
            case ABIGAIL -> new RouteSpec(
                preferClassic ? SynthesisPath.CLASSIC_AA : SynthesisPath.BOW_STANDARD,
                715.0, 0.5000, 150.0, 300.0, true);
            case CLASSIC_WHITE_A -> new RouteSpec(SynthesisPath.CLASSIC_A, 640.0, 0.5000, 150.0, 300.0, false);
            case CLASSIC_WHITE_AA -> new RouteSpec(SynthesisPath.CLASSIC_AA, 610.0, 0.5000, 150.0, 300.0, false);
            case OLGA_OLIVIA, CHLOE -> new RouteSpec(SynthesisPath.BABYLONIAN_ISOLATED, 0.0, 0.0, 0.0, 0.0, false);
            case UNKNOWN -> new RouteSpec(SynthesisPath.REJECTED_ZERO_FALLBACK, 0.0, 0.0, 0.0, 0.0, false);
        };
    }
}
