// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.arcadestaff;

import java.util.List;
import java.util.Optional;

public final class ArcadeStaffPhysicsKernel {
    public enum ArcadeStaffGender {
        FEMALE,
        MALE
    }

    public record ArcadeStaffSpec(
        int variantId,
        String name,
        ArcadeStaffGender gender,
        double heightFeet,
        boolean isBabylonFree,
        double bobFreqRadPerMs,
        double bobAmpPx,
        int primaryHexRgb,
        int accentHexRgb
    ) {}

    public record ArcadeStaffRenderPose(
        int variantId,
        double verticalBobPx,
        double scaledHeightPx,
        double scaledWidthPx,
        double patrolClearanceFt,
        boolean fitsArcadeAlcove,
        boolean isBabylonFree
    ) {}

    public static final List<ArcadeStaffSpec> ROSTER = List.of(
        new ArcadeStaffSpec(1, "Althea Rose", ArcadeStaffGender.FEMALE, 6.2, true, 0.005, 3.0, 0x4B0082, 0xFF0055),
        new ArcadeStaffSpec(2, "Zola Amelia", ArcadeStaffGender.FEMALE, 7.5, true, 0.005, 2.5, 0xFF8800, 0x00CCFF),
        new ArcadeStaffSpec(3, "Nesta Shoshana", ArcadeStaffGender.FEMALE, 5.8, true, 0.005, 2.5, 0x00A86B, 0xFF2244),
        new ArcadeStaffSpec(4, "Chandra Priya", ArcadeStaffGender.FEMALE, 6.9, true, 0.0045, 2.4, 0xB22222, 0xFFD700),
        new ArcadeStaffSpec(5, "Marcus Jah-B", ArcadeStaffGender.MALE, 3.0, true, 0.006, 2.0, 0x2E8B57, 0xFFD700),
        new ArcadeStaffSpec(6, "Kenzo Shinto", ArcadeStaffGender.MALE, 5.5, true, 0.005, 2.2, 0xFFFFFF, 0xD4AF37),
        new ArcadeStaffSpec(7, "Bhalendra Dev", ArcadeStaffGender.MALE, 8.0, true, 0.004, 3.2, 0xFF9933, 0xFFD700),
        new ArcadeStaffSpec(8, "Little Rahula", ArcadeStaffGender.MALE, 2.0, true, 0.008, 1.5, 0xA80000, 0xFFEA00)
    );

    private ArcadeStaffPhysicsKernel() {}

    public static Optional<ArcadeStaffSpec> getSpec(int variantId) {
        if (variantId < 1 || variantId > ROSTER.size()) {
            return Optional.empty();
        }
        return Optional.of(ROSTER.get(variantId - 1));
    }

    public static ArcadeStaffRenderPose evalPose(
        int variantId,
        double scale,
        double timeMs,
        double alcoveHeightFt
    ) {
        Optional<ArcadeStaffSpec> opt = getSpec(variantId);
        if (opt.isEmpty()) {
            return new ArcadeStaffRenderPose(0, 0.0, 0.0, 0.0, 0.0, false, false);
        }
        ArcadeStaffSpec s = opt.get();
        double safeScale = Math.max(0.1, scale);
        double phase = timeMs * s.bobFreqRadPerMs();
        double bob = s.variantId() == 8
            ? Math.cos(phase) * s.bobAmpPx()
            : Math.sin(phase) * s.bobAmpPx();
        double scaledH = s.heightFeet() * 17.5 * safeScale;
        double ratio = s.variantId() == 8 ? 0.37 : 0.25;
        return new ArcadeStaffRenderPose(
            s.variantId(),
            bob,
            scaledH,
            scaledH * ratio,
            Math.max(1.5, s.heightFeet() * 0.45),
            (s.heightFeet() + 0.5) <= alcoveHeightFt,
            s.isBabylonFree()
        );
    }

    public static boolean verifyRosterIntegrity() {
        for (ArcadeStaffSpec s : ROSTER) {
            if (!s.isBabylonFree() || s.heightFeet() < 2.0 || s.heightFeet() > 8.0) {
                return false;
            }
        }
        return true;
    }
}
