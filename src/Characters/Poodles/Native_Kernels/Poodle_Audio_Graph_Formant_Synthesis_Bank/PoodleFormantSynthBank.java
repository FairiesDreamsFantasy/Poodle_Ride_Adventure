// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.audio;

import java.util.List;

public final class PoodleFormantSynthBank {
    public static final double ABIGAY_MAIN_YIP_GAIN = 0.5125;

    public enum VoiceProfileId { ABIGAY, ANNINNE_AMELIA, DYMOND, ABIGAIL, CLASSIC_A, CLASSIC_AA, BABYLONIAN }
    public record FormantBand(double centerHz, double bandwidthHz, double amplitude) {}
    public record VoicePreset(VoiceProfileId id, double f0Hz, double outputGain, double openQuotient, List<FormantBand> bands, boolean craftedAllowed) {}

    private PoodleFormantSynthBank() {}

    public static VoicePreset getPreset(VoiceProfileId id) {
        return switch (id) {
            case BABYLONIAN -> new VoicePreset(id, 0.0, 0.0, 0.0, List.of(), false);
            case ABIGAY -> new VoicePreset(id, 360, ABIGAY_MAIN_YIP_GAIN, 0.56, List.of(
                new FormantBand(680, 95, 0.88), new FormantBand(1420, 130, 0.64), new FormantBand(2680, 185, 0.36), new FormantBand(3750, 240, 0.18)), true);
            case ANNINNE_AMELIA -> new VoicePreset(id, 374, 0.500, 0.54, List.of(
                new FormantBand(705, 92, 0.86), new FormantBand(1480, 128, 0.66), new FormantBand(2790, 180, 0.38), new FormantBand(3890, 235, 0.20)), true);
            case DYMOND -> new VoicePreset(id, 330, 0.500, 0.62, List.of(
                new FormantBand(590, 105, 0.92), new FormantBand(1310, 140, 0.62), new FormantBand(2520, 195, 0.34), new FormantBand(3520, 250, 0.16)), true);
            case ABIGAIL -> new VoicePreset(id, 385, 0.500, 0.52, List.of(
                new FormantBand(725, 88, 0.84), new FormantBand(1560, 122, 0.68), new FormantBand(2880, 175, 0.40), new FormantBand(4020, 225, 0.22)), true);
            case CLASSIC_AA -> new VoicePreset(id, 320, 0.480, 0.64, List.of(
                new FormantBand(560, 110, 0.90), new FormantBand(1240, 150, 0.58), new FormantBand(2400, 210, 0.30), new FormantBand(3380, 260, 0.14)), true);
            case CLASSIC_A -> new VoicePreset(id, 345, 0.485, 0.60, List.of(
                new FormantBand(620, 102, 0.89), new FormantBand(1360, 142, 0.60), new FormantBand(2580, 200, 0.32), new FormantBand(3600, 250, 0.15)), true);
        };
    }

    public static double glottalExcitation(double phase01, double openQuotient) {
        double t = phase01 - Math.floor(phase01);
        double oq = Math.max(0.25, Math.min(0.88, openQuotient));
        if (t >= oq) return 0.0;
        double u = t / oq;
        return (3.0 * u * u - 4.0 * u * u * u) * (1.0 - u);
    }
}
