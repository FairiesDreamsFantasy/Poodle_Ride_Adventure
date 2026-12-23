/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_GROOMING_POMPOM_PHYSICS_HPP
#define PRA_PDL_GROOMING_POMPOM_PHYSICS_HPP

#include "grooming_pompom.h"
#include <vector>

namespace pra::poodles::grooming {

class CoatGroomingSolver final {
public:
    explicit CoatGroomingSolver(PraPdlCoatStyle style = PRA_PDL_COAT_CLASSIC_CONTINENTAL, double radius_cm = 6.5);

    [[nodiscard]] PraPdlSquashDeformation EvalSquash(double vertical_squash) const noexcept;
    [[nodiscard]] std::vector<PraPdlHelixPoint> SampleCurlStrand(uint32_t segments, double time_s, double poodle_y) const;
    void StepEars(double ax_mps2, double ay_mps2, double dt_s) noexcept;
    [[nodiscard]] const PraPdlEarPendulumState &LeftEar() const noexcept { return left_ear_; }
    [[nodiscard]] const PraPdlPomPomSpec &Spec() const noexcept { return spec_; }

private:
    PraPdlPomPomSpec spec_{};
    PraPdlEarPendulumState left_ear_{0.0, 0.0, 0.16, 1.45};
};

} // namespace pra::poodles::grooming

#endif /* PRA_PDL_GROOMING_POMPOM_PHYSICS_HPP */
