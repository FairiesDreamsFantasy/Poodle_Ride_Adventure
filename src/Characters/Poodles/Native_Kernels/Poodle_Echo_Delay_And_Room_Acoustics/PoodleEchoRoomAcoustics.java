// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.acoustics;

public final class PoodleEchoRoomAcoustics {
    public static final double ANNINNE_TAP1_MS = 120.0;
    public static final double ANNINNE_TAP2_MS = 250.0;
    public static final double CORE_TAP1_MS = 150.0;
    public static final double CORE_TAP2_MS = 300.0;
    public static final double SPEED_OF_SOUND_MPS = 343.2;

    private static final double[] OCTAVE_FREQS = {125, 250, 500, 1000, 2000, 4000, 8000, 16000};

    public enum EchoPoodleId { ABIGAY, ANNINNE_AMELIA, DYMOND, ABIGAIL, CLASSIC, BABYLONIAN }
    public enum EchoAreaId { FOYER, GARDEN, PORCH, TEA_ROOM, DISHWASHER_ROOM, LOBBY_ELEVATOR, RUGGED_FIELD, STORYBOOK_HALL }

    public record RoomAcousticSpec(
        EchoAreaId area, double volumeM3, double surfaceAreaM2, double opennessFactor, boolean echoEnabled, double[] bandAlpha
    ) {}

    public record EchoTapProfile(
        EchoPoodleId poodle, EchoAreaId area, boolean active,
        double tap1Ms, double tap2Ms, double tap1Gain, double tap2Gain,
        double feedbackGain, double lowpassCutoffHz, double rt60OneKhzS, double directWetMix
    ) {}

    private static final RoomAcousticSpec[] ROOM_SPECS = {
        new RoomAcousticSpec(EchoAreaId.FOYER, 1480, 790, 0.08, true, new double[]{0.03, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11, 0.15}),
        new RoomAcousticSpec(EchoAreaId.GARDEN, 18000, 4200, 0.96, false, new double[]{0.62, 0.68, 0.74, 0.80, 0.86, 0.90, 0.93, 0.95}),
        new RoomAcousticSpec(EchoAreaId.PORCH, 920, 510, 0.54, true, new double[]{0.26, 0.30, 0.34, 0.38, 0.42, 0.46, 0.51, 0.56}),
        new RoomAcousticSpec(EchoAreaId.TEA_ROOM, 410, 340, 0.05, true, new double[]{0.14, 0.16, 0.19, 0.22, 0.25, 0.28, 0.32, 0.37}),
        new RoomAcousticSpec(EchoAreaId.DISHWASHER_ROOM, 240, 232, 0.03, true, new double[]{0.04, 0.04, 0.05, 0.06, 0.07, 0.09, 0.12, 0.16}),
        new RoomAcousticSpec(EchoAreaId.LOBBY_ELEVATOR, 38, 68, 0.02, true, new double[]{0.02, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11}),
        new RoomAcousticSpec(EchoAreaId.RUGGED_FIELD, 24000, 5600, 0.98, false, new double[]{0.72, 0.78, 0.84, 0.88, 0.91, 0.94, 0.96, 0.98}),
        new RoomAcousticSpec(EchoAreaId.STORYBOOK_HALL, 840, 560, 0.06, true, new double[]{0.16, 0.18, 0.21, 0.24, 0.27, 0.31, 0.35, 0.40})
    };

    private PoodleEchoRoomAcoustics() {}

    public static RoomAcousticSpec getRoomSpec(EchoAreaId area) {
        return ROOM_SPECS[area.ordinal()];
    }

    public static double airAttenuationDbPerM(double freqHz, double tempC, double relHumidity) {
        double f = Math.max(60.0, freqHz);
        double tk = Math.max(220.0, tempC + 273.15);
        double rh = Math.max(5.0, Math.min(100.0, relHumidity));
        double tRel = tk / 293.15;
        double psat = Math.pow(10.0, -6.8346 * Math.pow(273.16 / tk, 1.261) + 4.6151);
        double h = rh * psat;
        double frO = 24.0 + 40400.0 * h * ((0.02 + h) / (0.391 + h));
        double frN = Math.pow(tRel, -0.5) * (9.0 + 280.0 * h * Math.exp(-4.17 * (Math.pow(tRel, -1.0 / 3.0) - 1.0)));
        double f2 = f * f;
        double termO = 0.01275 * Math.exp(-2239.1 / tk) / (frO + f2 / frO);
        double termN = 0.1068 * Math.exp(-3352.0 / tk) / (frN + f2 / frN);
        return 8.685889638 * f2 * (1.84e-11 * Math.sqrt(tRel) + Math.pow(tRel, -2.5) * (termO + termN));
    }

    public static double computeEyringRt60(RoomAcousticSpec room, int bandIndex) {
        if (!room.echoEnabled || bandIndex < 0 || bandIndex >= OCTAVE_FREQS.length) return 0.0;
        double alpha = Math.max(0.005, Math.min(0.995, room.bandAlpha[bandIndex]));
        double airNpM = airAttenuationDbPerM(OCTAVE_FREQS[bandIndex], 21.0, 48.0) / 4.342944819;
        double denom = room.surfaceAreaM2 * (-Math.log(1.0 - alpha)) + 4.0 * airNpM * room.volumeM3;
        if (denom <= 1e-9) return 0.0;
        return (0.161 * room.volumeM3 / denom) * (1.0 - 0.65 * Math.max(0.0, Math.min(1.0, room.opennessFactor)));
    }

    public static EchoTapProfile buildProfile(EchoPoodleId poodle, EchoAreaId area, double distanceM, double tempC) {
        if (poodle == EchoPoodleId.BABYLONIAN) {
            return new EchoTapProfile(poodle, area, false, 0, 0, 0, 0, 0, 1600, 0, 0);
        }
        RoomAcousticSpec room = getRoomSpec(area);
        double soundMps = SPEED_OF_SOUND_MPS * Math.sqrt(Math.max(220.0, tempC + 273.15) / 293.15);
        double tScale = SPEED_OF_SOUND_MPS / soundMps;
        double t1 = (poodle == EchoPoodleId.ANNINNE_AMELIA ? ANNINNE_TAP1_MS : CORE_TAP1_MS) * tScale;
        double t2 = (poodle == EchoPoodleId.ANNINNE_AMELIA ? ANNINNE_TAP2_MS : CORE_TAP2_MS) * tScale;
        double rt60 = computeEyringRt60(room, 3);
        if (!room.echoEnabled) {
            return new EchoTapProfile(poodle, area, false, t1, t2, 0, 0, 0, 8000, 0, 0);
        }
        double dist = Math.max(0.5, Math.min(60.0, distanceM));
        double scale = 1.0 - 0.55 * room.opennessFactor;
        double g1 = Math.min(0.48, 0.34 * (1.0 - room.bandAlpha[3]) * scale / (1.0 + 0.04 * dist));
        double g2 = Math.min(0.32, 0.62 * g1);
        double rtNorm = Math.max(0.15, Math.min(2.6, rt60));
        return new EchoTapProfile(
            poodle, area, true, t1, t2, g1, g2,
            Math.min(0.68, 0.14 + 0.20 * rtNorm * scale),
            2800.0 + 3600.0 * (1.0 - room.bandAlpha[6]),
            rt60,
            Math.min(0.42, 0.12 + 0.16 * rtNorm * scale)
        );
    }
}
