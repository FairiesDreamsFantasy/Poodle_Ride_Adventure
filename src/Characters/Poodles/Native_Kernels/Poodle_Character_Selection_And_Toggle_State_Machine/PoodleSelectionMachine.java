// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.selection;

public final class PoodleSelectionMachine {
    public enum MountId { ABIGAY, ANNINNE_AMELIA, DYMOND, ABIGAIL, CLASSIC_WHITE, CLASSIC_SMALL, CLASSIC_YELLOW, OLGA_OLIVIA }
    public enum BarkSetting { BOW, CLASSIC_A, CLASSIC_AA, BABYLON_NOISE }
    public enum ZoneScreen { PLAY_AREA, SELECTION_MENU, STORYBOOK_DECISION, STORYBOOK_COURSE, WANDAS_WARP_HOUSE, INVENTORY }

    public record InputDispatch(boolean movePoodle, boolean navigateUi, int focusedCard, BarkSetting bark) {}

    private MountId activePoodle;
    private MountId savedPriorPoodle;
    private boolean hasSavedPrior;
    private ZoneScreen zone = ZoneScreen.PLAY_AREA;
    private boolean userPrefersClassicBark;
    private int focusedCardIndex;
    private final int cardCount = 8;

    public PoodleSelectionMachine(MountId initial) {
        this.activePoodle = initial;
        this.savedPriorPoodle = initial;
        this.focusedCardIndex = initial.ordinal();
    }

    public MountId activePoodle() { return activePoodle; }
    public ZoneScreen zone() { return zone; }

    public BarkSetting resolveBark() {
        return switch (activePoodle) {
            case OLGA_OLIVIA -> BarkSetting.BABYLON_NOISE;
            case CLASSIC_WHITE, CLASSIC_SMALL -> BarkSetting.CLASSIC_A;
            case CLASSIC_YELLOW -> BarkSetting.CLASSIC_AA;
            case DYMOND -> userPrefersClassicBark ? BarkSetting.CLASSIC_AA : BarkSetting.BOW;
            case ABIGAY, ANNINNE_AMELIA, ABIGAIL -> userPrefersClassicBark ? BarkSetting.CLASSIC_A : BarkSetting.BOW;
        };
    }

    public void toggleBarkPreference() {
        if (activePoodle.ordinal() <= MountId.ABIGAIL.ordinal()) {
            userPrefersClassicBark = !userPrefersClassicBark;
        }
    }

    public void transitionZone(ZoneScreen next) {
        if (next == ZoneScreen.STORYBOOK_DECISION) {
            zone = next;
        } else if (next == ZoneScreen.STORYBOOK_COURSE) {
            if (!hasSavedPrior) {
                savedPriorPoodle = activePoodle;
                hasSavedPrior = true;
            }
            activePoodle = MountId.DYMOND;
            zone = next;
        } else if (next == ZoneScreen.WANDAS_WARP_HOUSE) {
            if (hasSavedPrior) {
                activePoodle = savedPriorPoodle;
                hasSavedPrior = false;
            }
            zone = next;
        } else {
            zone = next;
        }
    }

    public InputDispatch routeArrowKey(int delta) {
        boolean uiLocked = zone == ZoneScreen.SELECTION_MENU || zone == ZoneScreen.STORYBOOK_DECISION || zone == ZoneScreen.INVENTORY;
        if (uiLocked) {
            focusedCardIndex = Math.floorMod(focusedCardIndex + delta, cardCount);
            return new InputDispatch(false, true, focusedCardIndex, resolveBark());
        }
        return new InputDispatch(true, false, focusedCardIndex, resolveBark());
    }
}
