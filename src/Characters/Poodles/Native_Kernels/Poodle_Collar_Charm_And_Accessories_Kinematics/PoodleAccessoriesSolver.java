// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.accessories;

public final class PoodleAccessoriesSolver {
    public static final double GRAVITY_MPS2 = 9.80665;
    public static final double DIAMOND_ASPECT = 1.6250;
    public static final double MAX_CLASP_LOAD_N = 280.0;

    public enum CharmGeometry { ROUND_TAG, HORIZONTAL_DIAMOND, HEART_MEDALLION, MARIGOLD_CREST }

    private final CharmGeometry geometry;
    private final double pivotLenM;
    private final double massKg;
    private final double dragCoeff;
    private double angleRad;
    private double omegaRadS;
    private double claspTensionN;

    public PoodleAccessoriesSolver(CharmGeometry geometry, double pivotLenM, double massKg) {
        this.geometry = geometry;
        this.pivotLenM = Math.max(0.02, Math.min(0.25, pivotLenM));
        this.massKg = Math.max(0.005, Math.min(0.50, massKg));
        this.dragCoeff = (geometry == CharmGeometry.HORIZONTAL_DIAMOND) ? 1.12 : 1.05;
    }

    private double alpha(double th, double om, double ax, double ay, double wind) {
        double gEff = Math.max(1.0, GRAVITY_MPS2 + ay);
        double relV = pivotLenM * om - wind * Math.cos(th);
        double aero = (0.5 * 1.225 * dragCoeff * 0.00038 * relV * Math.abs(relV)) / (massKg * pivotLenM);
        return -(gEff / pivotLenM) * Math.sin(th) - (ax / pivotLenM) * Math.cos(th) - aero - 4.2 * om;
    }

    public double stepRk4(double dtSec, double ax, double ay, double wind, double gripN) {
        double dt = Math.max(1e-6, Math.min(0.05, dtSec));
        double th = angleRad, om = omegaRadS;
        double k1t = om, k1o = alpha(th, om, ax, ay, wind);
        double k2t = om + 0.5 * dt * k1o, k2o = alpha(th + 0.5 * dt * k1t, k2t, ax, ay, wind);
        double k3t = om + 0.5 * dt * k2o, k3o = alpha(th + 0.5 * dt * k2t, k3t, ax, ay, wind);
        double k4t = om + dt * k3o, k4o = alpha(th + dt * k3t, k4t, ax, ay, wind);

        angleRad = Math.max(-1.35, Math.min(1.35, th + (dt / 6.0) * (k1t + 2.0 * k2t + 2.0 * k3t + k4t)));
        omegaRadS = om + (dt / 6.0) * (k1o + 2.0 * k2o + 2.0 * k3o + k4o);
        double vsq = (pivotLenM * omegaRadS) * (pivotLenM * omegaRadS);
        claspTensionN = Math.max(0.0, massKg * (GRAVITY_MPS2 * Math.cos(angleRad) + vsq / pivotLenM)) + Math.max(0.0, gripN);
        return angleRad;
    }

    public boolean isClaspSafe() { return claspTensionN <= MAX_CLASP_LOAD_N; }
    public CharmGeometry getGeometry() { return geometry; }
}
