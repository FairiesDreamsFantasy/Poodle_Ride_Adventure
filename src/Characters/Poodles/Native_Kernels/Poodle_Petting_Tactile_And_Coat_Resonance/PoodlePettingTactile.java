// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.petting;

public final class PoodlePettingTactile {
    public static final double GAIN_STD_A = 1.040;
    public static final double GAIN_ABIGAIL = 1.050;

    public enum Profile { UNKNOWN, ABIGAY, ANNINNE_AMELIA, DYMOND, ABIGAIL }

    private final double targetGain;
    private double dispMm;
    private double velMmS;
    private double affection;

    public PoodlePettingTactile(Profile profile) {
        this.targetGain = switch (profile) {
            case ABIGAY, ANNINNE_AMELIA, DYMOND -> GAIN_STD_A;
            case ABIGAIL -> GAIN_ABIGAIL;
            case UNKNOWN -> 0.0;
        };
    }

    public double step(double pressureN, double speedMps, double dtSec) {
        if (targetGain <= 0.0 || dtSec <= 0.0) return 0.0;
        double dt = Math.max(1e-6, Math.min(0.05, dtSec));
        double p = Math.max(0.0, Math.min(45.0, pressureN));
        double v = Math.max(0.0, Math.min(2.5, Math.abs(speedMps)));
        double accel = 320.0 * (p / 1.65 - dispMm) - 34.0 * velMmS;
        velMmS += accel * dt;
        dispMm = Math.max(0.0, Math.min(28.0, dispMm + velMmS * dt));
        double excit = (v * 0.48 + 0.04) * (0.3 + 0.7 * (dispMm / 18.0));
        affection = Math.max(0.0, Math.min(1.0, affection + ((p > 0.1 && v > 0.02) ? 0.32 * dt : -0.08 * dt)));
        return targetGain * Math.max(0.0, Math.min(1.0, 0.28 * excit));
    }

    public double getTargetGain() { return targetGain; }
    public double getAffection() { return affection; }
}
