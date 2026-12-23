// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.nose;

public final class PoodleNoseHygrometry {
    public enum NoseStandard { REJECTED, STD_A_WARM_DRY, STD_C_COLD_WET }
    public enum BreedId { UNKNOWN, ABIGAY, ANNINNE_AMELIA, DYMOND, ABIGAIL, OLGA_OLIVIA }

    public record BrdfResult(NoseStandard standard, double tempC, double moistureUm, double specular, boolean warmAndDry) {}

    public static NoseStandard classify(BreedId id) {
        return switch (id) {
            case ABIGAY, ANNINNE_AMELIA, DYMOND, ABIGAIL -> NoseStandard.STD_A_WARM_DRY;
            case OLGA_OLIVIA -> NoseStandard.STD_C_COLD_WET;
            case UNKNOWN -> NoseStandard.REJECTED;
        };
    }

    public static BrdfResult evaluate(BreedId id, double ndl, double ndv, double ndh, double hum) {
        NoseStandard std = classify(id);
        if (std == NoseStandard.REJECTED) return new BrdfResult(std, 0.0, 0.0, 0.0, false);
        boolean dry = std == NoseStandard.STD_A_WARM_DRY;
        double rough = dry ? 0.140 : 0.032;
        double a2 = rough * rough * rough * rough;
        double h = Math.max(0.0, Math.min(1.0, ndh));
        double denom = (h * h) * (a2 - 1.0) + 1.0;
        double ndf = a2 / (Math.PI * denom * denom + 1e-12);
        double v = Math.max(1e-3, Math.min(1.0, ndv));
        double l = Math.max(1e-4, Math.min(1.0, ndl));
        double k = ((rough + 1.0) * (rough + 1.0)) / 8.0;
        double geom = (v / (v * (1.0 - k) + k)) * (l / (l * (1.0 - k) + k));
        double f0 = dry ? 0.048 : Math.pow((1.333 - 1.0) / 2.333, 2.0);
        double fres = f0 + (1.0 - f0) * Math.pow(1.0 - h, 5.0);
        double spec = (ndf * geom * fres) / (4.0 * v * Math.max(l, 1e-3) + 1e-6);
        return new BrdfResult(std, dry ? 36.8 - 0.15 * hum : 26.4 - 1.8 * (1.0 - hum), dry ? 0.0 : 14.0 + 18.0 * hum, spec, dry);
    }
}
