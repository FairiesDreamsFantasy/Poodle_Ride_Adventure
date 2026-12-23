# Physics_Constraints_And_Springs Native Kernels — Protection Notice

## 2000% Ultra-Broad Protection & Craftsmanship Directive
This directory is part of `src/System/Engine/Native_Kernels/` for **Poodle Ride Adventure** and is protected under 2000% Ultra-Broad Protections.

### Scientific Scope
- **Exact Analytical Critically-Damped Spring-Damper**: Closed-form solution $x(t) = (x_0 + (v_0 + \omega_0 x_0)t)e^{-\omega_0 t}$ for zero-overshoot camera tracking, collar-grasp tension, and rider lean transitions.
- **4th-Order Runge-Kutta (RK4) General Spring-Damper Integrator**: Supports underdamped, critically damped, and overdamped harmonic regimes ($\zeta < 1$, $\zeta = 1$, $\zeta > 1$).
- **Verlet Lead/Rope Distance-Constraint Solver**: Multi-iteration Jakobsen distance projection for poodle leads, collars, and hanging manor lanterns.
- **Standardization "A" Head Stability Coupler**: Couples rider torso lean (`riderYOffset`) via damped inertia while mathematically locking the poodle's head vertical coordinate strictly to the poodle's rhythm (`headYOffset == poodleYOffset`, zero leakage from `riderYOffset`).

### Protection Rules
- Do NOT break Head Stability (`headYOffset` MUST remain strictly independent of `riderYOffset`).
- Do NOT stub, delete, or simplify any file in this directory. All files carry `SPDX-License-Identifier: GPL-3.0-or-later`.
