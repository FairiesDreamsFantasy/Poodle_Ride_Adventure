// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.physics;

/**
 * Analytical critically-damped harmonic spring and Head-Stability rider coupler.
 */
public final class SpringDamperPhysics {
    private double position;
    private double velocity;
    private double target;
    private final double omegaRadS;

    public SpringDamperPhysics(double initial, double omegaRadS) {
        this.position = initial;
        this.target = initial;
        this.omegaRadS = Math.max(1e-6, omegaRadS);
    }

    public void setTarget(double target) { this.target = target; }
    public double getPosition() { return position; }
    public double getVelocity() { return velocity; }

    public void stepCriticalExact(double dtSec) {
        double x0 = position - target;
        double v0 = velocity;
        double e = Math.exp(-omegaRadS * dtSec);
        double c2 = v0 + omegaRadS * x0;
        double xt = (x0 + c2 * dtSec) * e;
        double vt = (c2 - omegaRadS * (x0 + c2 * dtSec)) * e;
        position = target + xt;
        velocity = vt;
    }

    public static double standardizedHeadYOffset(double poodleRhythmY, double riderLeanY) {
        // Head Stability invariant: completely isolated from riderLeanY
        return poodleRhythmY;
    }
}
