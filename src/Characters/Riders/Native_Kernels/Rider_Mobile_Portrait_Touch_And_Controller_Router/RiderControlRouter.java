// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.riders.controls;

public final class RiderControlRouter {
    public enum InputFormFactor {
        DESKTOP,
        PHONE_PORTRAIT,
        TABLET_PORTRAIT
    }

    public enum UiScreenContext {
        PLAY_AREA,
        RIDER_SELECT,
        POODLE_SELECT,
        STORYBOOK_OR_INVENTORY
    }

    public enum ControllerAction {
        NONE,
        JUMP,
        INTERACT,
        UI_NAVIGATE,
        CEDELLA_SMOOTH_MOVE,
        DISCRETE_ARROW_STEP
    }

    public record ControlRouterInput(
        InputFormFactor formFactor,
        UiScreenContext screenContext,
        boolean keyboardConnected,
        boolean controllerConnected,
        boolean aButtonPressed,
        boolean interactableInRange,
        boolean arrowKeyPressed,
        boolean cedellaNumpadActive,
        double numpadTurnAxis,
        double deltaSec
    ) {}

    public record ControlRouterOutput(
        ControllerAction primaryAction,
        boolean touchControlsVisible,
        boolean touchCommandsModalAvailable,
        boolean arrowMovesCharacter,
        boolean bypassGridSnapping,
        double smoothYawDeltaDeg
    ) {}

    private RiderControlRouter() {}

    public static ControlRouterOutput routeInput(ControlRouterInput in) {
        boolean isMobile =
            in.formFactor() == InputFormFactor.PHONE_PORTRAIT
                || in.formFactor() == InputFormFactor.TABLET_PORTRAIT;
        boolean touchVis = isMobile && !(in.keyboardConnected() || in.controllerConnected());
        boolean inPlay = in.screenContext() == UiScreenContext.PLAY_AREA;
        boolean inUiOverlay = in.screenContext() == UiScreenContext.STORYBOOK_OR_INVENTORY;

        ControllerAction action = ControllerAction.NONE;
        boolean arrowMoves = false;
        boolean bypassSnap = false;
        double yawDelta = 0.0;

        if (in.aButtonPressed()) {
            action = inPlay
                ? (in.interactableInRange() ? ControllerAction.INTERACT : ControllerAction.JUMP)
                : ControllerAction.UI_NAVIGATE;
        } else if (in.cedellaNumpadActive() && inPlay) {
            action = ControllerAction.CEDELLA_SMOOTH_MOVE;
            bypassSnap = true;
            double dt = Math.max(0.0, Math.min(0.25, in.deltaSec()));
            double axis = Math.max(-1.0, Math.min(1.0, in.numpadTurnAxis()));
            yawDelta = axis * 180.0 * dt;
        } else if (in.arrowKeyPressed()) {
            if (inUiOverlay || !inPlay) {
                action = ControllerAction.UI_NAVIGATE;
                arrowMoves = false;
            } else {
                action = ControllerAction.DISCRETE_ARROW_STEP;
                arrowMoves = true;
            }
        }

        return new ControlRouterOutput(
            action,
            touchVis,
            isMobile,
            arrowMoves,
            bypassSnap,
            yawDelta
        );
    }

    public static boolean shouldAnnounce45Deg(double prevYawDeg, double nextYawDeg) {
        double p = ((prevYawDeg % 360.0) + 360.0) % 360.0;
        double n = ((nextYawDeg % 360.0) + 360.0) % 360.0;
        return ((int) Math.floor(p / 45.0)) != ((int) Math.floor(n / 45.0));
    }
}
