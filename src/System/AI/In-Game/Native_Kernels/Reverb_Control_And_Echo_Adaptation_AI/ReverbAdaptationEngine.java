// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (Java)

package com.poodlerideadventure.ai.reverb;

public final class ReverbAdaptationEngine {
    public static final double FT_TO_METERS = 0.3048;
    public static final double SPEED_OF_SOUND_MS = 343.2;
    public static final double EYRING_CONSTANT = 0.161;

    public enum ZoneClass {
        ENCLOSED_ROOM, GRAND_FOYER, PORCH_OPEN, ARCHWAY_PORTAL, OUTDOOR_GARDEN, MEDITATION_HALL, CAVERN_STONE
    }

    public enum CraftedPoodleEcho {
        ABIGAY, ANNINNE_AMELIA, DYMOND, ABIGAIL
    }

    public record RoomGeometry(
        double lengthFt, double widthFt, double heightFt,
        double floorAlpha, double wallAlpha, double ceilingAlpha,
        double humidityPct, double openApertureRatio, ZoneClass zoneClass
    ) {}

    public record ReverbSolution(
        boolean dryBypass, double volumeM3, double surfaceAreaM2, double meanAlpha,
        double rt60Sec, double predelayMs, double wetGain, double dampingHz,
        double schroederHz, double criticalDistM
    ) {}

    public record BarkEchoPlan(
        boolean echoActive, double primaryDelayMs, double secondaryDelayMs,
        double primaryGain, double secondaryGain, double feedbackLimit
    ) {}

    private static double clamp(double v, double lo, double hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    public static double airAttenuationM(double humidityPct) {
        double rh = clamp(humidityPct, 10.0, 95.0);
        double dryExcess = (100.0 - rh) / 90.0;
        return 0.0012 + 0.0048 * dryExcess * dryExcess;
    }

    public static boolean isDryBypass(RoomGeometry g) {
        return g.zoneClass() == ZoneClass.PORCH_OPEN
            || g.zoneClass() == ZoneClass.ARCHWAY_PORTAL
            || g.zoneClass() == ZoneClass.OUTDOOR_GARDEN
            || g.zoneClass() == ZoneClass.MEDITATION_HALL
            || g.openApertureRatio() >= 0.42;
    }

    public static ReverbSolution solveCavity(RoomGeometry g) {
        double lx = clamp(g.lengthFt(), 6.0, 2000.0) * FT_TO_METERS;
        double ly = clamp(g.widthFt(), 6.0, 2000.0) * FT_TO_METERS;
        double lz = clamp(g.heightFt(), 7.0, 240.0) * FT_TO_METERS;

        double vol = lx * ly * lz;
        double areaFloor = lx * ly;
        double areaWalls = 2.0 * (lx + ly) * lz;
        double totalArea = 2.0 * areaFloor + areaWalls;

        double aFloor = clamp(g.floorAlpha(), 0.01, 0.98);
        double aWall = clamp(g.wallAlpha(), 0.01, 0.98);
        double aCeil = clamp(g.ceilingAlpha(), 0.01, 0.98);
        double openR = clamp(g.openApertureRatio(), 0.0, 0.95);

        double closedAlpha = (areaFloor * aFloor + areaWalls * aWall + areaFloor * aCeil) / totalArea;
        double effAlpha = clamp((1.0 - openR) * closedAlpha + openR * 0.99, 0.02, 0.985);

        if (isDryBypass(g)) {
            return new ReverbSolution(true, vol, totalArea, effAlpha, 0.0, 0.0, 0.0, 12000.0, 0.0, 1e6);
        }

        double mAir = airAttenuationM(g.humidityPct());
        double denom = (-totalArea * Math.log(1.0 - effAlpha)) + 4.0 * mAir * vol;
        double rt60 = clamp(denom > 1e-6 ? (EYRING_CONSTANT * vol) / denom : 0.25, 0.12, 4.80);
        double meanFreePath = (4.0 * vol) / totalArea;

        return new ReverbSolution(
            false, vol, totalArea, effAlpha, rt60,
            clamp((meanFreePath / SPEED_OF_SOUND_MS) * 1000.0, 4.0, 68.0),
            clamp((1.0 - effAlpha) * (0.14 + 0.16 * Math.log1p(rt60)), 0.04, 0.52),
            clamp(8800.0 - effAlpha * 5400.0 - mAir * 320000.0, 1800.0, 9200.0),
            2000.0 * Math.sqrt(rt60 / vol),
            0.057 * Math.sqrt(vol / rt60)
        );
    }

    public static BarkEchoPlan computeBarkEcho(CraftedPoodleEcho poodle, ReverbSolution sol) {
        double d1 = poodle == CraftedPoodleEcho.ANNINNE_AMELIA ? 120.0 : 150.0;
        double d2 = poodle == CraftedPoodleEcho.ANNINNE_AMELIA ? 250.0 : 300.0;
        if (sol.dryBypass() || sol.rt60Sec() < 0.20) {
            return new BarkEchoPlan(false, d1, d2, 0.0, 0.0, 0.0);
        }
        double scale = clamp((sol.rt60Sec() - 0.15) / 2.20, 0.10, 1.00);
        return new BarkEchoPlan(true, d1, d2, clamp(0.32 * scale, 0.04, 0.36), clamp(0.16 * scale, 0.02, 0.20), clamp(0.28 * scale, 0.05, 0.34));
    }
}
