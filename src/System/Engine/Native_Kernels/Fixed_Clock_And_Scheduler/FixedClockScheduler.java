// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler & xoshiro256** PRNG Kernel (Java 17)

package com.poodlerideadventure.system.engine.nativekernels.clock;

import java.util.*;

public final class FixedClockScheduler {
    public record ScheduledEvent(long eventId, int generation, int category, double fireTimeSec, int payloadA, double payloadB) {}

    public static final class FixedClock {
        public final double fixedDtSec;
        private double accum, simTimeSec, alpha;
        private long tickCount;
        private boolean paused;

        public FixedClock(double fixedDtSec) {
            this.fixedDtSec = (Double.isFinite(fixedDtSec) && fixedDtSec >= 0.001 && fixedDtSec <= 0.1) ? fixedDtSec : 1.0 / 60.0;
        }
        public void setPaused(boolean p) { paused = p; if (p) { accum = 0; alpha = 0; } }
        public double getSimTimeSec() { return simTimeSec; }
        public long getTickCount() { return tickCount; }
        public double getAlpha() { return alpha; }

        public int advance(double rawDt) {
            if (paused || !Double.isFinite(rawDt) || rawDt <= 0.0) return 0;
            accum += Math.min(rawDt, 0.10);
            int steps = 0;
            while (accum >= fixedDtSec && steps < 6) { accum -= fixedDtSec; simTimeSec += fixedDtSec; tickCount++; steps++; }
            if (accum > fixedDtSec) accum %= fixedDtSec;
            alpha = Math.max(0.0, Math.min(1.0, accum / fixedDtSec));
            return steps;
        }
    }

    public static final class Xoshiro256SS {
        private final long[] s = new long[4];
        public Xoshiro256SS(long seed) {
            long sm = seed != 0 ? seed : 0x517cc1b727220a95L;
            for (int i = 0; i < 4; i++) {
                sm += 0x9e3779b97f4a7c15L;
                long z = sm;
                z = (z ^ (z >>> 30)) * 0xbf58476d1ce4e5b9L;
                z = (z ^ (z >>> 27)) * 0x94d049bb133111ebL;
                s[i] = z ^ (z >>> 31);
            }
        }
        public long nextLong() {
            long res = Long.rotateLeft(s[1] * 5L, 7) * 9L;
            long t = s[1] << 17;
            s[2] ^= s[0]; s[3] ^= s[1]; s[1] ^= s[2]; s[0] ^= s[3];
            s[2] ^= t; s[3] = Long.rotateLeft(s[3], 45);
            return res;
        }
        public double nextUnit() { return (nextLong() >>> 11) * (1.0 / 9007199254740992.0); }
    }
}
