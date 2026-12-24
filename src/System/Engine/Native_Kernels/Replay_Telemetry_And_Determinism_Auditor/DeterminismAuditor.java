// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.determinism;

/**
 * Quantized FNV-1a 64-bit rolling simulation state determinism auditor.
 */
public final class DeterminismAuditor {
    private static final long FNV_OFFSET_64 = 0xcbf29ce484222325L;
    private static final long FNV_PRIME_64 = 0x100000001b3L;
    private long rollingHash;

    public DeterminismAuditor(long seed) {
        this.rollingHash = mix64(FNV_OFFSET_64, seed);
    }

    private static long mix64(long h, long v) {
        for (int i = 0; i < 8; i++) {
            h ^= (v >>> (i * 8)) & 0xFFL;
            h *= FNV_PRIME_64;
        }
        return h;
    }

    public long hashStep(long tick, int areaId, int poodleId, double x, double y, double z, double headingDeg) {
        long h = mix64(rollingHash, tick);
        h = mix64(h, ((areaId & 0xFFFFFFFFL) << 32) | (poodleId & 0xFFFFFFFFL));
        h = mix64(h, Double.isFinite(x) ? Math.round(x * 1000.0) : 0L);
        h = mix64(h, Double.isFinite(y) ? Math.round(y * 1000.0) : 0L);
        h = mix64(h, Double.isFinite(z) ? Math.round(z * 1000.0) : 0L);
        rollingHash = mix64(h, Double.isFinite(headingDeg) ? Math.round(headingDeg * 1000.0) : 0L);
        return rollingHash;
    }

    public long getRollingHash() { return rollingHash; }
}
