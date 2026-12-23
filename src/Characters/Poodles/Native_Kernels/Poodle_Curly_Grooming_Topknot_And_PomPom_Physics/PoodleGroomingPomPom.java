// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.grooming;

public final class PoodleGroomingPomPom {
    public enum CoatStyle { CLASSIC_CONTINENTAL, LONG_WAVY_ANNINNE, TEDDY_CURL, SLENDER_MARIGOLD }

    public record PomPomSpec(
        double restRadiusCm, double curlFrequencyHz, double waveAmplitudeCm,
        double springKNPerM, double dampingRatio, double restVolumeCm3
    ) {}

    public record SquashDeformation(
        double scaleX, double scaleY, double scaleZ, double volumeCm3, double volumeErrorRel
    ) {}

    private PoodleGroomingPomPom() {}

    public static PomPomSpec getSpec(CoatStyle style, double baseRadiusCm) {
        double r = Math.max(1.5, Math.min(28.0, baseRadiusCm));
        double v = (4.0 / 3.0) * Math.PI * r * r * r;
        return switch (style) {
            case LONG_WAVY_ANNINNE -> new PomPomSpec(r, 2.4, 1.65, 42.0, 0.28, v);
            case TEDDY_CURL -> new PomPomSpec(r, 5.6, 0.95, 68.0, 0.36, v);
            case SLENDER_MARIGOLD -> new PomPomSpec(r, 4.2, 0.78, 60.0, 0.32, v);
            case CLASSIC_CONTINENTAL -> new PomPomSpec(r, 6.0, 1.10, 74.0, 0.38, v);
        };
    }

    public static SquashDeformation conserveVolume(double restRadiusCm, double verticalSquash) {
        double r = Math.max(1.5, Math.min(28.0, restRadiusCm));
        double sy = Math.max(0.55, Math.min(1.45, verticalSquash));
        double lat = 1.0 / Math.sqrt(sy);
        double vRest = (4.0 / 3.0) * Math.PI * r * r * r;
        double vDef = (4.0 / 3.0) * Math.PI * (r * lat) * (r * sy) * (r * lat);
        return new SquashDeformation(lat, sy, lat, vDef, Math.abs(vDef - vRest) / vRest);
    }
}
