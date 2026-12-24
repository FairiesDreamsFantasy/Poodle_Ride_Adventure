// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Riders.Controls
{
    public enum InputFormFactor
    {
        Desktop = 0,
        PhonePortrait = 1,
        TabletPortrait = 2
    }

    public enum UiScreenContext
    {
        PlayArea = 0,
        RiderSelect = 1,
        PoodleSelect = 2,
        StorybookOrInventory = 3
    }

    public enum ControllerAction
    {
        None = 0,
        Jump = 1,
        Interact = 2,
        UiNavigate = 3,
        CedellaSmoothMove = 4,
        DiscreteArrowStep = 5
    }

    public readonly record struct ControlRouterInput(
        InputFormFactor FormFactor,
        UiScreenContext ScreenContext,
        bool KeyboardConnected,
        bool ControllerConnected,
        bool AButtonPressed,
        bool InteractableInRange,
        bool ArrowKeyPressed,
        bool CedellaNumpadActive,
        double NumpadTurnAxis,
        double DeltaSec
    );

    public readonly record struct ControlRouterOutput(
        ControllerAction PrimaryAction,
        bool TouchControlsVisible,
        bool TouchCommandsModalAvailable,
        bool ArrowMovesCharacter,
        bool BypassGridSnapping,
        double SmoothYawDeltaDeg
    );

    public static class RiderControlRouter
    {
        public static ControlRouterOutput Route(ControlRouterInput input)
        {
            bool isMobile = input.FormFactor == InputFormFactor.PhonePortrait ||
                            input.FormFactor == InputFormFactor.TabletPortrait;
            bool touchVis = isMobile && !(input.KeyboardConnected || input.ControllerConnected);
            bool inPlay = input.ScreenContext == UiScreenContext.PlayArea;
            bool inUiOverlay = input.ScreenContext == UiScreenContext.StorybookOrInventory;

            ControllerAction action = ControllerAction.None;
            bool arrowMoves = false;
            bool bypassSnap = false;
            double yawDelta = 0.0;

            if (input.AButtonPressed)
            {
                action = inPlay
                    ? (input.InteractableInRange ? ControllerAction.Interact : ControllerAction.Jump)
                    : ControllerAction.UiNavigate;
            }
            else if (input.CedellaNumpadActive && inPlay)
            {
                action = ControllerAction.CedellaSmoothMove;
                bypassSnap = true;
                double dt = Math.Clamp(input.DeltaSec, 0.0, 0.25);
                double axis = Math.Clamp(input.NumpadTurnAxis, -1.0, 1.0);
                yawDelta = axis * 180.0 * dt;
            }
            else if (input.ArrowKeyPressed)
            {
                if (inUiOverlay || !inPlay)
                {
                    action = ControllerAction.UiNavigate;
                    arrowMoves = false;
                }
                else
                {
                    action = ControllerAction.DiscreteArrowStep;
                    arrowMoves = true;
                }
            }

            return new ControlRouterOutput(
                PrimaryAction: action,
                TouchControlsVisible: touchVis,
                TouchCommandsModalAvailable: isMobile,
                ArrowMovesCharacter: arrowMoves,
                BypassGridSnapping: bypassSnap,
                SmoothYawDeltaDeg: yawDelta
            );
        }

        public static bool ShouldAnnounce45Deg(double prevYawDeg, double nextYawDeg)
        {
            static double Wrap360(double d)
            {
                double r = d % 360.0;
                return r < 0.0 ? r + 360.0 : r;
            }
            int prevSector = (int)Math.Floor(Wrap360(prevYawDeg) / 45.0);
            int nextSector = (int)Math.Floor(Wrap360(nextYawDeg) / 45.0);
            return prevSector != nextSector;
        }
    }
}
