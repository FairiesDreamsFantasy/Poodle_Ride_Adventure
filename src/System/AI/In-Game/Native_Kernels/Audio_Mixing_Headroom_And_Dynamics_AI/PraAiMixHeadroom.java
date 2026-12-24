// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (Java)

package com.poodlerideadventure.systemai.audiomixingheadroom;

public final class PraAiMixHeadroom {

    public static final int BUS_COUNT = 5;
    public static final double CEILING_DBFS = -1.0;
    public static final double ABIGAY_YIP_GAIN = 0.5125;
    public static final double PETTING_GAIN_PRIMARY = 1.040;
    public static final double PETTING_GAIN_ABIGAIL = 1.050;

    public enum BusId {
        TTS_SPEECH, CRAFTED_VOCAL, FOLEY_LANDING, AMBIENT_REVERB, BABYLONIAN_RAW
    }

    public record MixFrameReport(
        double[] busInputRms,
        double[] busGainOut,
        double craftedReverbSend,
        double babylonianReverbSend,
        double summedPeakLinear,
        double limiterGainReductionDb,
        double momentaryLufs,
        double crestFactorDb,
        boolean babylonianIsolated
    ) {}

    private final double thresholdDb;
    private final double ceilingDb;
    private final double ratio;
    private final double kneeWidthDb;
    private final double attackMs;
    private final double releaseMs;
    private final double sampleRateHz;
    private double envLinear = 0.0;

    public PraAiMixHeadroom(
        double thresholdDb, double ceilingDb, double ratio,
        double kneeWidthDb, double attackMs, double releaseMs, double sampleRateHz
    ) {
        this.thresholdDb = thresholdDb;
        this.ceilingDb = ceilingDb;
        this.ratio = Math.max(1.0, ratio);
        this.kneeWidthDb = Math.max(0.0, kneeWidthDb);
        this.attackMs = Math.max(0.05, attackMs);
        this.releaseMs = Math.max(1.0, releaseMs);
        this.sampleRateHz = sampleRateHz < 8000.0 ? 48000.0 : sampleRateHz;
    }

    private static double clamp(double v, double lo, double hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    public static double linearToDb(double linear) {
        double mag = Math.abs(linear);
        return mag < 1e-12 ? -240.0 : 20.0 * Math.log10(mag);
    }

    public static double dbToLinear(double db) {
        return db <= -240.0 ? 0.0 : Math.pow(10.0, db / 20.0);
    }

    public static double softKneeGainDb(double inputDb, double thresholdDb, double ratio, double kneeWidthDb) {
        double safeRatio = Math.max(1.0, ratio);
        double safeKnee = Math.max(0.0, kneeWidthDb);
        double overshoot = inputDb - thresholdDb;
        double halfKnee = 0.5 * safeKnee;
        if (2.0 * overshoot <= -safeKnee) return 0.0;
        if (2.0 * Math.abs(overshoot) < safeKnee && safeKnee > 1e-9) {
            double term = overshoot + halfKnee;
            return ((1.0 / safeRatio) - 1.0) * (term * term) / (2.0 * safeKnee);
        }
        return (thresholdDb + overshoot / safeRatio) - inputDb;
    }

    public double processSample(double sample) {
        double absIn = Math.abs(sample);
        double aCoeff = Math.exp(-1000.0 / (attackMs * sampleRateHz));
        double rCoeff = Math.exp(-1000.0 / (releaseMs * sampleRateHz));
        envLinear = absIn > envLinear
            ? aCoeff * envLinear + (1.0 - aCoeff) * absIn
            : rCoeff * envLinear + (1.0 - rCoeff) * absIn;
        double grDb = softKneeGainDb(linearToDb(envLinear), thresholdDb, ratio, kneeWidthDb);
        double ceilLin = dbToLinear(ceilingDb);
        return clamp(sample * dbToLinear(grDb), -ceilLin, ceilLin);
    }

    public static double momentaryLufs(double[] samples) {
        if (samples == null || samples.length == 0) return -70.0;
        double sumSq = 0.0;
        for (double s : samples) sumSq += s * s;
        double meanSq = sumSq / samples.length;
        return meanSq <= 1e-12 ? -70.0 : clamp(-0.691 + 10.0 * Math.log10(meanSq), -70.0, 0.0);
    }

    public static double crestFactorDb(double[] samples) {
        if (samples == null || samples.length == 0) return 0.0;
        double peak = 0.0, sumSq = 0.0;
        for (double s : samples) {
            double a = Math.abs(s);
            if (a > peak) peak = a;
            sumSq += a * a;
        }
        double rms = Math.sqrt(sumSq / samples.length);
        return (rms <= 1e-12 || peak <= 1e-12) ? 0.0 : 20.0 * Math.log10(peak / rms);
    }

    public static double busDuckGain(BusId bus, double ttsActivity, double vocalActivity, double foleyActivity) {
        double tts = clamp(ttsActivity, 0.0, 1.0);
        double voc = clamp(vocalActivity, 0.0, 1.0);
        double fol = clamp(foleyActivity, 0.0, 1.0);
        return switch (bus) {
            case TTS_SPEECH -> 1.0;
            case CRAFTED_VOCAL -> dbToLinear(-3.0 * tts);
            case FOLEY_LANDING -> dbToLinear(-7.0 * tts - 2.5 * voc);
            case AMBIENT_REVERB -> dbToLinear(-10.0 * tts - 4.0 * voc - 1.5 * fol);
            case BABYLONIAN_RAW -> dbToLinear(-12.0 * tts - 3.0 * voc);
        };
    }

    public MixFrameReport evaluateMixFrame(double[] busRms, boolean activeCharIsBabylonian, double requestedReverbSend) {
        double[] inputs = new double[BUS_COUNT];
        double[] gains = new double[BUS_COUNT];
        BusId[] buses = BusId.values();
        double ttsAct = clamp((busRms.length > 0 ? busRms[0] : 0.0) * 2.5, 0.0, 1.0);
        double vocAct = clamp((busRms.length > 1 ? busRms[1] : 0.0) * 2.0, 0.0, 1.0);
        double folAct = clamp((busRms.length > 2 ? busRms[2] : 0.0) * 2.0, 0.0, 1.0);

        double energySum = 0.0, peakSum = 0.0;
        for (int b = 0; b < BUS_COUNT; b++) {
            double rms = b < busRms.length ? Math.max(0.0, busRms[b]) : 0.0;
            inputs[b] = rms;
            double g = busDuckGain(buses[b], ttsAct, vocAct, folAct);
            if (buses[b] == BusId.BABYLONIAN_RAW && !activeCharIsBabylonian) g = 0.0;
            if (buses[b] == BusId.CRAFTED_VOCAL && activeCharIsBabylonian) g = 0.0;
            gains[b] = g;
            double scaled = rms * g;
            energySum += scaled * scaled;
            peakSum += scaled * 1.4142135623730951;
        }
        double craftedSend = activeCharIsBabylonian ? 0.0 : clamp(requestedReverbSend, 0.0, 1.0);
        double rmsTotal = Math.sqrt(energySum);
        double lufs = energySum > 1e-12 ? clamp(-0.691 + 10.0 * Math.log10(energySum), -70.0, 0.0) : -70.0;
        double crest = (rmsTotal > 1e-12 && peakSum > 1e-12) ? 20.0 * Math.log10(peakSum / rmsTotal) : 0.0;
        double grDb = softKneeGainDb(linearToDb(peakSum), thresholdDb, ratio, kneeWidthDb);
        double limited = processSample(peakSum);
        return new MixFrameReport(inputs, gains, craftedSend, 0.0, limited, grDb, lufs, crest, true);
    }
}
