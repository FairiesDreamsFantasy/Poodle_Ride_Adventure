// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.rhythm;

public final class PoodleRhythmClock {
    public enum GaitCadence { STOPPED, NYHABINGHI_VSLOW, NYHABINGHI_SLOW, GALLOP_A_400MS, GALLOP_AA_300MS }
    public record RhythmTick(boolean pulseFired, int beatOrdinal, int unitIndex16, double accentGain, double periodMs) {}

    private double phase01;
    private int unitIndex16;
    private long cycleCount;
    private GaitCadence cadence;
    private final boolean craftedPoodle;

    public PoodleRhythmClock(GaitCadence cadence, boolean craftedPoodle) {
        this.cadence = cadence;
        this.craftedPoodle = craftedPoodle;
    }

    public static double periodMs(GaitCadence c) {
        return switch (c) {
            case NYHABINGHI_VSLOW -> 1180.0;
            case NYHABINGHI_SLOW -> 820.0;
            case GALLOP_A_400MS -> 400.0;
            case GALLOP_AA_300MS -> 300.0;
            case STOPPED -> 0.0;
        };
    }

    public long cycleCount() { return cycleCount; }

    public RhythmTick advance(double dtMs) {
        if (!craftedPoodle || dtMs <= 0.0) return new RhythmTick(false, 0, 0, 0.0, 0.0);
        double period = periodMs(cadence);
        if (period <= 0.0) return new RhythmTick(false, 0, 0, 0.0, 0.0);
        int prevUnit = ((int) Math.floor(phase01 * 16.0)) & 15;
        double next = phase01 + Math.min(period * 0.45, dtMs) / period;
        if (next >= 1.0) {
            cycleCount++;
            next -= Math.floor(next);
        }
        phase01 = next;
        int nextUnit = ((int) Math.floor(next * 16.0)) & 15;
        unitIndex16 = nextUnit;
        if (nextUnit != prevUnit) {
            if (cadence == GaitCadence.GALLOP_A_400MS || cadence == GaitCadence.GALLOP_AA_300MS) {
                if (nextUnit == 0) return new RhythmTick(true, 1, nextUnit, 1.00, period);
                if (nextUnit == 4) return new RhythmTick(true, 2, nextUnit, 0.84, period);
                if (nextUnit == 9) return new RhythmTick(true, 3, nextUnit, 0.92, period);
            } else {
                if (nextUnit == 0) return new RhythmTick(true, 1, nextUnit, 1.00, period);
                if (nextUnit == 3) return new RhythmTick(true, 2, nextUnit, 0.72, period);
                if (nextUnit == 8 || nextUnit == 12) return new RhythmTick(true, 3, nextUnit, 0.80, period);
            }
        }
        return new RhythmTick(false, 0, unitIndex16, 0.0, period);
    }
}
