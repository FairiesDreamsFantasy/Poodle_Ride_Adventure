// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.babylon;

public final class BabylonianPoodleSandbox {
    public static final boolean USES_STEP_16 = false;
    public static final boolean USES_GALLOP_123 = false;
    public static final boolean USES_ELEGANT_BARK = false;
    public static final boolean USES_CRAFTED_JUMP = false;
    public static final boolean WARM_AND_DRY_NOSE = false;

    public record ChaoticSample(double dx, double dy, double noisePet, double chaoticBarkHz, boolean quarantined) {}

    private int rng;

    public BabylonianPoodleSandbox(int seed) {
        this.rng = (seed == 0) ? 0x517CC1B7 : seed;
    }

    private int nextU32() {
        int x = (rng == 0) ? 0x9E3779B9 : rng;
        x ^= x << 13;
        x ^= x >>> 17;
        x ^= x << 5;
        rng = x;
        return x;
    }

    private static double bipolar(int raw) {
        return ((raw & 0x00FFFFFF) / (double) 0x00FFFFFF) * 2.0 - 1.0;
    }

    public ChaoticSample stepChaotic() {
        int r1 = nextU32(), r2 = nextU32(), r3 = nextU32();
        return new ChaoticSample(
            2.4 * bipolar(r1),
            3.1 * bipolar(r2),
            0.38 * bipolar(r3),
            380.0 + 190.0 * (0.5 * (bipolar(r1 ^ r3) + 1.0)),
            !USES_STEP_16 && !USES_GALLOP_123 && !USES_ELEGANT_BARK && !USES_CRAFTED_JUMP && !WARM_AND_DRY_NOSE
        );
    }
}
