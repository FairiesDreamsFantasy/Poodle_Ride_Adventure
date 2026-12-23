// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.ai.driftguard;

public final class DriftGuardInvariant {
    public static final double ABIGAY_BARK_GAIN = 0.5125;
    public static final double PET_GAIN_STD_A = 1.040;
    public static final double PET_GAIN_ABIGAIL = 1.050;
    public static final double GALLOP_MS_STD_A = 400.0;
    public static final double GALLOP_MS_STD_AA = 300.0;
    public static final double SKY_RAMP_WIDTH_FT = 19.5;
    public static final double ANNINNE_TAIL_DEG = 45.0;
    public static final int OFFICIAL_LEVEL_ZERO = 0;

    public static final int FLAG_BARK_GAIN = 1 << 0;
    public static final int FLAG_PET_GAIN = 1 << 1;
    public static final int FLAG_GALLOP_MS = 1 << 2;
    public static final int FLAG_SKY_RAMP_WIDTH = 1 << 3;
    public static final int FLAG_HEAD_STABILITY = 1 << 4;
    public static final int FLAG_HUD_PLACEMENT = 1 << 5;
    public static final int FLAG_LEVEL_ZERO = 1 << 6;
    public static final int FLAG_TAIL_ANGLE = 1 << 7;

    public enum Severity { NONE, WATCH, WARNING, CRITICAL }

    public record InvariantSnapshot(
        double abigayBarkGain,
        double stdAPetGain,
        double abigailPetGain,
        double stdAGallopMs,
        double stdAAGallopMs,
        double skyRampWidthFt,
        double anninneTailDeg,
        double headYOffset,
        double poodleYOffset,
        double riderYOffset,
        double hudTopPx,
        double canvasTopPx,
        int startLevelId
    ) {}

    public record InvariantAudit(
        int violationMask,
        int violationCount,
        Severity severity,
        double maxRelativeError
    ) {}

    public static final class CusumDetector {
        private final double target;
        private final double k;
        private final double h;
        private double sPos;
        private double sNeg;
        private long samples;
        private int alarms;

        public CusumDetector(double target, double k, double h) {
            this.target = Double.isFinite(target) ? target : 0.0;
            this.k = Double.isFinite(k) && k >= 0.0 ? k : 0.5;
            this.h = Double.isFinite(h) && h > 0.0 ? h : 5.0;
        }

        public void reset() {
            this.sPos = 0.0;
            this.sNeg = 0.0;
        }

        public Severity update(double sample) {
            if (!Double.isFinite(sample)) return Severity.CRITICAL;
            double diff = sample - target;
            sPos = Math.max(0.0, sPos + diff - k);
            sNeg = Math.max(0.0, sNeg - diff - k);
            samples++;
            double peak = Math.max(sPos, sNeg);
            if (peak >= h) {
                alarms++;
                return Severity.CRITICAL;
            }
            if (peak >= h * 0.70) return Severity.WARNING;
            if (peak >= h * 0.40) return Severity.WATCH;
            return Severity.NONE;
        }

        public long sampleCount() { return samples; }
        public int alarmCount() { return alarms; }
    }

    public static final class EwmaChart {
        private final double lambda;
        private final double controlSigma;
        private double mean;
        private double varEma = 1e-6;
        private long count;
        private boolean initialized;

        public EwmaChart(double lambda, double controlSigma) {
            this.lambda = Math.max(0.01, Math.min(0.95, Double.isFinite(lambda) ? lambda : 0.2));
            this.controlSigma = Math.max(1.0, Math.min(8.0, Double.isFinite(controlSigma) ? controlSigma : 3.0));
        }

        public Severity update(double sample) {
            if (!Double.isFinite(sample)) return Severity.CRITICAL;
            if (!initialized) {
                mean = sample;
                varEma = 1e-6;
                count = 1;
                initialized = true;
                return Severity.NONE;
            }
            double residual = sample - mean;
            double z = Math.abs(residual) / Math.sqrt(Math.max(varEma, 1e-9));
            mean = lambda * sample + (1.0 - lambda) * mean;
            varEma = Math.max(1e-9, lambda * residual * residual + (1.0 - lambda) * varEma);
            count++;
            if (count < 5) return Severity.NONE;
            if (z >= controlSigma) return Severity.CRITICAL;
            if (z >= controlSigma * 0.75) return Severity.WARNING;
            if (z >= controlSigma * 0.50) return Severity.WATCH;
            return Severity.NONE;
        }

        public double mean() { return mean; }
    }

    public static final class WelfordTracker {
        private long count;
        private double mean;
        private double m2;

        public void push(double v) {
            if (!Double.isFinite(v)) return;
            count++;
            double d = v - mean;
            mean += d / count;
            m2 += d * (v - mean);
        }

        public double variance() { return count < 2 ? 0.0 : m2 / (count - 1); }
        public double stddev() { return Math.sqrt(Math.max(0.0, variance())); }
        public double zscore(double v) {
            double sd = stddev();
            return (count < 2 || sd < 1e-12 || !Double.isFinite(v)) ? 0.0 : (v - mean) / sd;
        }
    }

    private DriftGuardInvariant() {}

    private static double relErr(double actual, double expected) {
        if (!Double.isFinite(actual) || !Double.isFinite(expected)) return 1.0;
        double denom = Math.abs(expected) > 1e-12 ? Math.abs(expected) : 1.0;
        return Math.abs(actual - expected) / denom;
    }

    public static InvariantAudit auditInvariants(InvariantSnapshot s, double relTol) {
        double tol = Double.isFinite(relTol) && relTol >= 0.0 ? relTol : 1e-6;
        double[][] pairs = {
            {s.abigayBarkGain(), ABIGAY_BARK_GAIN, FLAG_BARK_GAIN},
            {s.stdAPetGain(), PET_GAIN_STD_A, FLAG_PET_GAIN},
            {s.abigailPetGain(), PET_GAIN_ABIGAIL, FLAG_PET_GAIN},
            {s.stdAGallopMs(), GALLOP_MS_STD_A, FLAG_GALLOP_MS},
            {s.stdAAGallopMs(), GALLOP_MS_STD_AA, FLAG_GALLOP_MS},
            {s.skyRampWidthFt(), SKY_RAMP_WIDTH_FT, FLAG_SKY_RAMP_WIDTH},
            {s.anninneTailDeg(), ANNINNE_TAIL_DEG, FLAG_TAIL_ANGLE},
        };
        int mask = 0;
        double maxErr = 0.0;
        for (double[] p : pairs) {
            double err = relErr(p[0], p[1]);
            maxErr = Math.max(maxErr, err);
            if (err > tol) mask |= (int) p[2];
        }
        if (Math.abs(s.headYOffset() - s.poodleYOffset()) > tol) mask |= FLAG_HEAD_STABILITY;
        if (!(s.hudTopPx() < s.canvasTopPx())) mask |= FLAG_HUD_PLACEMENT;
        if (s.startLevelId() != OFFICIAL_LEVEL_ZERO) mask |= FLAG_LEVEL_ZERO;

        int count = Integer.bitCount(mask);
        int crit = FLAG_HUD_PLACEMENT | FLAG_LEVEL_ZERO | FLAG_HEAD_STABILITY;
        Severity sev = (count >= 2 || (mask & crit) != 0)
            ? Severity.CRITICAL
            : (count == 1 ? Severity.WARNING : Severity.NONE);
        return new InvariantAudit(mask, count, sev, maxErr);
    }
}
