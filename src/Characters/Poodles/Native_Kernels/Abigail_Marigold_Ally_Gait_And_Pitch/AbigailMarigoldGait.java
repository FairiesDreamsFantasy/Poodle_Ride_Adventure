// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.abigail;

public final class AbigailMarigoldGait {
    public static final double PETTING_GAIN = 1.050;
    public static final double GALLOP_PERIOD_MS = 300.0;
    public static final double ECHO_PRIMARY_MS = 150.0;
    public static final double ECHO_SECONDARY_MS = 300.0;
    public static final double SLENDER_HEAD_ASPECT = 0.72;
    public static final double BARK_PITCH_HZ = 715.0;

    private double phaseNorm;
    private double poodleYOffset;
    private double headYOffset;
    private double coatShading = 0.88;
    private double noseMirrorRadiance = 1.0;

    public void step(double dtMs, double riderLeanY, double lightDotN, double cosView, boolean galloping) {
        if (Double.isNaN(riderLeanY)) {
            throw new IllegalArgumentException("riderLeanY must be finite");
        }
        double period = galloping ? GALLOP_PERIOD_MS : 1120.0;
        phaseNorm = (phaseNorm + Math.max(0.0, dtMs) / period) % 1.0;
        poodleYOffset = galloping
            ? 3.05 * (0.65 * Math.sin(2.0 * Math.PI * phaseNorm) + 0.35 * Math.sin(6.0 * Math.PI * phaseNorm - 0.15))
            : 0.40 * Math.sin(2.0 * Math.PI * phaseNorm);
        headYOffset = poodleYOffset;
        double nl = Math.max(0.0, Math.min(1.0, lightDotN));
        coatShading = Math.max(0.18, Math.min(1.0, 0.874 * Math.pow(0.5 * nl + 0.5, 2.0)));
        double ndh = Math.max(0.0, Math.min(1.0, cosView));
        noseMirrorRadiance = 0.044 + 0.956 * Math.pow(ndh, 28.0);
    }

    public boolean headInvariantHolds(double eps) {
        return Math.abs(headYOffset - poodleYOffset) <= eps;
    }

    public double getCoatShading() { return coatShading; }
    public double getNoseMirrorRadiance() { return noseMirrorRadiance; }
}
