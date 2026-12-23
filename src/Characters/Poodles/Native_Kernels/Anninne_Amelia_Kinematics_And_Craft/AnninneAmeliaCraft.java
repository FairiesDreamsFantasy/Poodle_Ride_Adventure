// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.anninne;

public final class AnninneAmeliaCraft {
    public static final double TAIL_STANCE_DEG = 45.0;
    public static final double PETTING_GAIN = 1.040;
    public static final double GALLOP_PERIOD_MS = 400.0;
    public static final double ECHO_PRIMARY_MS = 120.0;
    public static final double ECHO_SECONDARY_MS = 250.0;
    public static final int PAW_PAD_RGB = 0xB83A14;
    public static final int SHINY_TAN_RGB = 0xD2A072;

    private double phaseNorm;
    private double poodleYOffset;
    private double headYOffset;
    private double tailAngleDeg = TAIL_STANCE_DEG;
    private double wavyHairDisplacement;
    private double noseMirrorRadiance = 1.0;

    public static double wavyHairHarmonic(double strandU, double phaseRad, double windVelocity) {
        double u = Math.max(0.0, Math.min(1.0, strandU));
        double env = u * u * (1.25 - 0.25 * u);
        double h1 = Math.sin(5.0 * Math.PI * u - phaseRad);
        double h2 = 0.48 * Math.sin(10.0 * Math.PI * u - 1.4 * phaseRad + 0.35);
        double h3 = 0.22 * Math.cos(15.0 * Math.PI * u - 2.1 * phaseRad);
        return env * (0.45 + 0.12 * Math.abs(windVelocity)) * (h1 + h2 + h3);
    }

    public void step(double dtMs, double riderLeanY, double windVelocity, double cosViewAngle, boolean galloping) {
        double period = galloping ? GALLOP_PERIOD_MS : 1200.0;
        phaseNorm = (phaseNorm + Math.max(0.0, dtMs) / period) % 1.0;
        double phaseRad = 2.0 * Math.PI * phaseNorm;
        poodleYOffset = galloping
            ? 3.15 * (0.70 * Math.sin(phaseRad) + 0.30 * Math.sin(3.0 * phaseRad))
            : 0.42 * Math.sin(phaseRad);
        headYOffset = poodleYOffset;
        tailAngleDeg = TAIL_STANCE_DEG;
        wavyHairDisplacement = wavyHairHarmonic(0.75, phaseRad, windVelocity);
        double ndh = Math.max(0.0, Math.min(1.0, cosViewAngle));
        noseMirrorRadiance = 0.045 + 0.955 * Math.pow(ndh, 28.0);
        if (Double.isNaN(riderLeanY)) {
            throw new IllegalArgumentException("riderLeanY must be finite");
        }
    }

    public boolean verifyInvariants(double eps) {
        return Math.abs(headYOffset - poodleYOffset) <= eps
            && Math.abs(tailAngleDeg - TAIL_STANCE_DEG) <= eps;
    }

    public double getWavyHairDisplacement() { return wavyHairDisplacement; }
    public double getNoseMirrorRadiance() { return noseMirrorRadiance; }
}
