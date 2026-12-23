// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.invariants;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;

public final class PoodleTelemetryInvariants {
    public static final int CRC32C_POLY = 0x82F63B78;
    public static final double ABIGAY_BARK_GAIN = 0.5125;
    public static final double PET_GAIN_CORE = 1.040;
    public static final double PET_GAIN_ABIGAIL = 1.050;
    public static final double GALLOP_A_MS = 400.0;
    public static final double GALLOP_AA_MS = 300.0;
    public static final double ANNINNE_TAIL_DEG = 45.0;
    public static final double SKY_RAMP_FT = 19.5;

    public static final int FAULT_BARK_GAIN = 1 << 0;
    public static final int FAULT_PET_GAIN = 1 << 1;
    public static final int FAULT_GALLOP_TIMING = 1 << 2;
    public static final int FAULT_TAIL_ANGLE = 1 << 3;
    public static final int FAULT_HEAD_STABILITY = 1 << 4;
    public static final int FAULT_SKY_RAMP_DIM = 1 << 5;
    public static final int FAULT_HUD_BELOW_CANVAS = 1 << 6;
    public static final int FAULT_BABYLON_LEAK = 1 << 7;

    public record CraftTelemetry(
        double abigayBarkGain, double corePetGain, double abigailPetGain,
        double gallopAMs, double gallopAaMs, double anninneTailDeg,
        double poodleY, double headY, double riderLeanY,
        double skyRampWidthFt, double hudBottomY, double canvasTopY,
        boolean babylonianSharesCraftedAudio
    ) {}

    public static final class WelfordStats {
        private long count;
        private double mean;
        private double m2;

        public void push(double x) {
            if (!Double.isFinite(x)) return;
            count++;
            double d = x - mean;
            mean += d / count;
            m2 += d * (x - mean);
        }

        public double mean() { return mean; }
        public double stddev() { return count < 2 ? 0.0 : Math.sqrt(Math.max(0.0, m2 / (count - 1))); }
    }

    private PoodleTelemetryInvariants() {}

    public static int crc32c(int seed, byte[] data) {
        int crc = ~seed;
        for (byte b : data) {
            crc ^= (b & 0xFF);
            for (int k = 0; k < 8; k++) {
                int mask = -((crc & 1));
                crc = (crc >>> 1) ^ (CRC32C_POLY & mask);
            }
        }
        return ~crc;
    }

    public static int digest(CraftTelemetry t) {
        ByteBuffer bb = ByteBuffer.allocate(12 * 8 + 1).order(ByteOrder.LITTLE_ENDIAN);
        bb.putDouble(t.abigayBarkGain).putDouble(t.corePetGain).putDouble(t.abigailPetGain);
        bb.putDouble(t.gallopAMs).putDouble(t.gallopAaMs).putDouble(t.anninneTailDeg);
        bb.putDouble(t.poodleY).putDouble(t.headY).putDouble(t.riderLeanY);
        bb.putDouble(t.skyRampWidthFt).putDouble(t.hudBottomY).putDouble(t.canvasTopY);
        bb.put((byte) (t.babylonianSharesCraftedAudio ? 1 : 0));
        return crc32c(0, bb.array());
    }

    public static int audit(CraftTelemetry t) {
        int f = 0;
        if (Math.abs(t.abigayBarkGain - ABIGAY_BARK_GAIN) > 1e-6) f |= FAULT_BARK_GAIN;
        if (Math.abs(t.corePetGain - PET_GAIN_CORE) > 1e-6 || Math.abs(t.abigailPetGain - PET_GAIN_ABIGAIL) > 1e-6)
            f |= FAULT_PET_GAIN;
        if (Math.abs(t.gallopAMs - GALLOP_A_MS) > 1e-6 || Math.abs(t.gallopAaMs - GALLOP_AA_MS) > 1e-6)
            f |= FAULT_GALLOP_TIMING;
        if (Math.abs(t.anninneTailDeg - ANNINNE_TAIL_DEG) > 1e-6) f |= FAULT_TAIL_ANGLE;
        if (Math.abs(t.headY - t.poodleY) > 1e-9 || !Double.isFinite(t.riderLeanY)) f |= FAULT_HEAD_STABILITY;
        if (Math.abs(t.skyRampWidthFt - SKY_RAMP_FT) > 1e-6) f |= FAULT_SKY_RAMP_DIM;
        if (t.hudBottomY > t.canvasTopY + 1e-9) f |= FAULT_HUD_BELOW_CANVAS;
        if (t.babylonianSharesCraftedAudio) f |= FAULT_BABYLON_LEAK;
        return f;
    }
}
