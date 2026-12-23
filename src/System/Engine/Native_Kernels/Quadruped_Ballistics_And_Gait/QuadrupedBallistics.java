// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (Java 17)

package com.poodlerideadventure.system.engine.nativekernels.quadruped;

public final class QuadrupedBallistics {
    public static final double GRAVITY_FT_S2 = 32.1740485564;
    public static final double FT_TO_METERS = 0.3048;
    public static final double FORELIMB_LOAD_FRACTION = 0.62;
    public static final double HINDLIMB_LOAD_FRACTION = 0.38;
    public static final double STD_A_GALLOP_PERIOD_MS = 400.0;
    public static final double STD_AA_GALLOP_PERIOD_MS = 300.0;

    public enum PoodleLineage {
        ABIGAY_ROSE_KONE(0), ANNINNE_AMELIA(1), DYMOND_DAISY(2),
        ABIGAIL_MARIGOLD(3), CLASSIC_WHITE(4),
        BABYLONIAN_OLGA_OLIVIA(90), BABYLONIAN_PRISCILLA(91);
        public final int code;
        PoodleLineage(int c) { this.code = c; }
        public boolean isBabylonian() { return this == BABYLONIAN_OLGA_OLIVIA || this == BABYLONIAN_PRISCILLA; }
    }

    public enum GaitMode { IDLE, VERY_SLOW_NYHABINGHI, SLOW_NYHABINGHI, WALK, TROT, CANTER, GALLOP }
    public enum JumpKind { NONE, STANDING, FORWARD, RUNNING }

    public record GaitMetrics(
        double cyclePeriodMs, double speedFtS, double strideLengthFt,
        double poodleYOffsetFt, double riderYOffsetFt, double headYOffsetFt,
        double phase0To1, int beatIndex, int stepUnit0To15, boolean footfallTriggered) {}

    public record LandingTelemetry(
        double touchdownVzFtS, double forelimbImpulseNs, double hindlimbImpulseNs, double landingKineticJ) {}

    public static double gallopPeriodMs(PoodleLineage lineage) {
        if (lineage.isBabylonian()) return 0.0;
        return lineage == PoodleLineage.ABIGAIL_MARIGOLD ? STD_AA_GALLOP_PERIOD_MS : STD_A_GALLOP_PERIOD_MS;
    }

    public static double computeApexFt(double vz0) {
        return (Double.isFinite(vz0) && vz0 > 0.0) ? (vz0 * vz0) / (2.0 * GRAVITY_FT_S2) : 0.0;
    }

    public static double computeFlightTimeSec(double vz0) {
        return (Double.isFinite(vz0) && vz0 > 0.0) ? (2.0 * vz0) / GRAVITY_FT_S2 : 0.0;
    }

    public static GaitMetrics evaluateGait(PoodleLineage lineage, GaitMode mode,
                                           double elapsedMs, double prevElapsedMs, double riderLeanRatio) {
        if (lineage.isBabylonian()) return null;
        double period = switch (mode) {
            case IDLE -> 1000.0;
            case VERY_SLOW_NYHABINGHI -> 1200.0;
            case SLOW_NYHABINGHI -> 900.0;
            case WALK -> 680.0;
            case TROT -> 520.0;
            case CANTER -> 450.0;
            case GALLOP -> gallopPeriodMs(lineage);
        };
        double scale = lineage == PoodleLineage.ABIGAIL_MARIGOLD ? 1.12 : 1.0;
        double speed = switch (mode) {
            case IDLE -> 0.0;
            case VERY_SLOW_NYHABINGHI -> 2.4 * scale;
            case SLOW_NYHABINGHI -> 4.2 * scale;
            case WALK -> 7.5 * scale;
            case TROT -> 12.0 * scale;
            case CANTER -> 17.5 * scale;
            case GALLOP -> 24.0 * scale;
        };
        double amp = switch (mode) {
            case IDLE -> 0.02;
            case VERY_SLOW_NYHABINGHI -> 0.06;
            case SLOW_NYHABINGHI -> 0.09;
            case WALK -> 0.14;
            case TROT -> 0.24;
            case CANTER -> 0.34;
            case GALLOP -> 0.46;
        };
        double phase = (Math.max(0.0, elapsedMs) % period) / period;
        double prevPhase = (Math.max(0.0, prevElapsedMs) % period) / period;
        double poodleY = amp * Math.sin(2.0 * Math.PI * phase);
        double lean = Math.max(0.0, Math.min(1.0, riderLeanRatio));
        int beatNow = (mode == GaitMode.GALLOP || mode == GaitMode.CANTER)
            ? (phase < 0.28 ? 1 : (phase < 0.60 ? 2 : 3))
            : Math.min(4, (int)(phase * 4.0) + 1);
        int beatPrev = (mode == GaitMode.GALLOP || mode == GaitMode.CANTER)
            ? (prevPhase < 0.28 ? 1 : (prevPhase < 0.60 ? 2 : 3))
            : Math.min(4, (int)(prevPhase * 4.0) + 1);
        int stepUnit = Math.max(0, Math.min(15, (int)Math.floor(phase * 16.0)));
        return new GaitMetrics(period, speed, speed * period / 1000.0,
            poodleY, poodleY - 0.38 * lean, poodleY, phase, beatNow, stepUnit,
            mode != GaitMode.IDLE && (beatNow != beatPrev || phase < prevPhase));
    }
}
