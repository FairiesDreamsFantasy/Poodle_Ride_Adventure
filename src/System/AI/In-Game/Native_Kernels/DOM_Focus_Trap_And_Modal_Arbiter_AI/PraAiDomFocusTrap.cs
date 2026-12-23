// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (C# 12)

using System;
using System.Collections.Generic;
using System.Linq;

namespace PoodleRideAdventure.SystemAI.DomFocusTrap
{
    public enum LayerKind
    {
        Gameplay = 0,
        HudToolbar = 1,
        Inventory = 2,
        Storybook = 3,
        PoodleSelect = 4,
        RiderSelect = 5,
        TouchCommands = 6,
        PauseMenu = 7,
        AdInterstitial = 8,
        CriticalAlert = 9
    }

    public enum KeyKind
    {
        ArrowUp = 1,
        ArrowDown = 2,
        ArrowLeft = 3,
        ArrowRight = 4,
        Tab = 5,
        ShiftTab = 6,
        Enter = 7,
        Space = 8,
        Escape = 9,
        NumpadJoystick = 10,
        GamepadA = 11
    }

    public enum InputRoute
    {
        Blocked = 0,
        GameplayMove = 1,
        GameplayJump = 2,
        UiNavigate = 3,
        UiActivate = 4,
        UiDismiss = 5,
        FocusCycle = 6
    }

    public readonly record struct FocusNode(
        uint NodeId,
        int TabIndex,
        bool Enabled,
        bool Visible,
        bool AriaHidden,
        bool IsHudControl,
        double RectX,
        double RectY,
        double RectW,
        double RectH)
    {
        public bool IsFocusable => Enabled && Visible && !AriaHidden && TabIndex >= 0 && RectW > 0.0 && RectH > 0.0;
        public double CenterX => RectX + 0.5 * RectW;
        public double CenterY => RectY + 0.5 * RectH;
    }

    public sealed class ModalFrame
    {
        public uint ModalId { get; init; }
        public LayerKind Kind { get; init; }
        public uint RestoreNodeId { get; init; }
        public uint ActiveNodeId { get; set; }
        public bool TrapFocus { get; init; }
        public bool AllowEscapeDismiss { get; init; }
        public bool BlocksGameplayArrows { get; init; }
        public bool BlocksCedellaNumpad { get; init; }
    }

    public readonly record struct DispatchDecision(
        InputRoute Route,
        uint TargetModalId,
        uint NextFocusNodeId,
        bool PoodleMovementAllowed,
        bool CedellaJoystickAllowed,
        bool HudAboveCanvasValid,
        double ConfidenceScore);

    public sealed class ModalFocusArbiter
    {
        public const uint InvalidNodeId = uint.MaxValue;
        public const int MaxDepth = 16;

        private readonly List<ModalFrame> _frames = new(MaxDepth);
        private readonly uint _gameplayFocusId;
        private ulong _transitions;

        public ModalFocusArbiter(uint gameplayFocusId = 1u)
        {
            _gameplayFocusId = gameplayFocusId;
        }

        public int Depth => _frames.Count;
        public ulong Transitions => _transitions;

        public static int LayerPriority(LayerKind kind) => kind switch
        {
            LayerKind.Gameplay => 0,
            LayerKind.HudToolbar => 10,
            LayerKind.Inventory => 30,
            LayerKind.Storybook => 35,
            LayerKind.PoodleSelect => 40,
            LayerKind.RiderSelect => 45,
            LayerKind.TouchCommands => 50,
            LayerKind.PauseMenu => 60,
            LayerKind.AdInterstitial => 80,
            LayerKind.CriticalAlert => 100,
            _ => -1
        };

        public static bool IsUiModeLayer(LayerKind kind) => kind != LayerKind.Gameplay;

        public static bool VerifyHudAboveCanvas(IReadOnlyList<FocusNode> nodes, double canvasTopPx)
        {
            if (canvasTopPx < 0.0) return false;
            foreach (var n in nodes)
            {
                if (n.IsHudControl && n.Visible && (n.RectY + n.RectH) > canvasTopPx + 0.5)
                {
                    return false;
                }
            }
            return true;
        }

        public bool PushModal(
            uint modalId,
            LayerKind kind,
            uint restoreNodeId,
            uint initialNodeId,
            bool allowEscapeDismiss = true)
        {
            if (_frames.Count >= MaxDepth || _frames.Any(f => f.ModalId == modalId))
            {
                return false;
            }
            var frame = new ModalFrame
            {
                ModalId = modalId,
                Kind = kind,
                RestoreNodeId = restoreNodeId,
                ActiveNodeId = initialNodeId,
                TrapFocus = kind != LayerKind.Gameplay && kind != LayerKind.HudToolbar,
                AllowEscapeDismiss = kind != LayerKind.AdInterstitial && allowEscapeDismiss,
                BlocksGameplayArrows = IsUiModeLayer(kind),
                BlocksCedellaNumpad = IsUiModeLayer(kind)
            };
            int prio = LayerPriority(kind);
            int idx = _frames.Count;
            while (idx > 0 && LayerPriority(_frames[idx - 1].Kind) > prio)
            {
                idx--;
            }
            _frames.Insert(idx, frame);
            _transitions++;
            return true;
        }

        public uint? PopModal()
        {
            if (_frames.Count == 0) return null;
            var popped = _frames[^1];
            _frames.RemoveAt(_frames.Count - 1);
            _transitions++;
            if (popped.RestoreNodeId != InvalidNodeId) return popped.RestoreNodeId;
            return _frames.Count > 0 ? _frames[^1].ActiveNodeId : _gameplayFocusId;
        }

        public bool IsGameplayBlocked => _frames.Any(f => f.BlocksGameplayArrows);

        public static uint CycleFocusRing(IReadOnlyList<FocusNode> nodes, uint currentNodeId, int direction)
        {
            var ordered = nodes
                .Select((node, index) => (node, index))
                .Where(pair => pair.node.IsFocusable)
                .OrderBy(pair => pair.node.TabIndex > 0 ? 0 : 1)
                .ThenBy(pair => pair.node.TabIndex > 0 ? pair.node.TabIndex : int.MaxValue)
                .ThenBy(pair => pair.index)
                .Select(pair => pair.node)
                .ToList();

            if (ordered.Count == 0) return InvalidNodeId;
            int idx = ordered.FindIndex(n => n.NodeId == currentNodeId);
            if (idx < 0) return direction >= 0 ? ordered[0].NodeId : ordered[^1].NodeId;
            int next = direction >= 0
                ? (idx + 1) % ordered.Count
                : (idx == 0 ? ordered.Count - 1 : idx - 1);
            return ordered[next].NodeId;
        }

        public static uint SpatialArrowTarget(IReadOnlyList<FocusNode> nodes, uint currentNodeId, KeyKind arrowKey)
        {
            (double ux, double uy) = arrowKey switch
            {
                KeyKind.ArrowUp => (0.0, -1.0),
                KeyKind.ArrowDown => (0.0, 1.0),
                KeyKind.ArrowLeft => (-1.0, 0.0),
                KeyKind.ArrowRight => (1.0, 0.0),
                _ => (0.0, 0.0)
            };
            if (ux == 0.0 && uy == 0.0) return currentNodeId;
            int originIdx = -1;
            for (int i = 0; i < nodes.Count; i++)
            {
                if (nodes[i].NodeId == currentNodeId) { originIdx = i; break; }
            }
            if (originIdx < 0) return CycleFocusRing(nodes, InvalidNodeId, 1);

            var origin = nodes[originIdx];
            uint bestId = currentNodeId;
            double bestCost = double.MaxValue;
            foreach (var cand in nodes)
            {
                if (cand.NodeId == currentNodeId || !cand.IsFocusable) continue;
                double dx = cand.CenterX - origin.CenterX;
                double dy = cand.CenterY - origin.CenterY;
                double primary = dx * ux + dy * uy;
                if (primary <= 1.0) continue;
                double ortho = Math.Abs(dx * (-uy) + dy * ux);
                double cost = primary + 2.25 * ortho + 0.002 * (dx * dx + dy * dy) / (primary + 1.0);
                if (cost < bestCost)
                {
                    bestCost = cost;
                    bestId = cand.NodeId;
                }
            }
            if (bestId == currentNodeId)
            {
                int step = (arrowKey is KeyKind.ArrowUp or KeyKind.ArrowLeft) ? -1 : 1;
                return CycleFocusRing(nodes, currentNodeId, step);
            }
            return bestId;
        }

        public DispatchDecision Arbitrate(KeyKind key, IReadOnlyList<FocusNode> nodes, double canvasTopPx)
        {
            bool hudOk = VerifyHudAboveCanvas(nodes, canvasTopPx);
            if (!IsGameplayBlocked)
            {
                return key switch
                {
                    KeyKind.ArrowUp or KeyKind.ArrowDown or KeyKind.ArrowLeft or KeyKind.ArrowRight or KeyKind.NumpadJoystick =>
                        new DispatchDecision(InputRoute.GameplayMove, 0u, _gameplayFocusId, true, true, hudOk, 1.0),
                    KeyKind.Space or KeyKind.GamepadA =>
                        new DispatchDecision(InputRoute.GameplayJump, 0u, _gameplayFocusId, true, true, hudOk, 1.0),
                    KeyKind.Tab or KeyKind.ShiftTab =>
                        new DispatchDecision(
                            InputRoute.FocusCycle, 0u,
                            CycleFocusRing(nodes, _gameplayFocusId, key == KeyKind.Tab ? 1 : -1),
                            true, true, hudOk, 0.85),
                    _ => new DispatchDecision(InputRoute.UiActivate, 0u, _gameplayFocusId, true, true, hudOk, 0.5)
                };
            }

            var top = _frames[^1];
            switch (key)
            {
                case KeyKind.ArrowUp:
                case KeyKind.ArrowDown:
                case KeyKind.ArrowLeft:
                case KeyKind.ArrowRight:
                    top.ActiveNodeId = SpatialArrowTarget(nodes, top.ActiveNodeId, key);
                    return new DispatchDecision(InputRoute.UiNavigate, top.ModalId, top.ActiveNodeId, false, false, hudOk, 1.0);
                case KeyKind.Tab:
                case KeyKind.ShiftTab:
                    top.ActiveNodeId = CycleFocusRing(nodes, top.ActiveNodeId, key == KeyKind.Tab ? 1 : -1);
                    return new DispatchDecision(InputRoute.FocusCycle, top.ModalId, top.ActiveNodeId, false, false, hudOk, 0.95);
                case KeyKind.Enter:
                case KeyKind.Space:
                case KeyKind.GamepadA:
                    return new DispatchDecision(InputRoute.UiActivate, top.ModalId, top.ActiveNodeId, false, false, hudOk, 0.90);
                case KeyKind.Escape:
                    if (top.AllowEscapeDismiss)
                    {
                        uint restored = PopModal() ?? _gameplayFocusId;
                        return new DispatchDecision(InputRoute.UiDismiss, top.ModalId, restored, false, false, hudOk, 1.0);
                    }
                    return new DispatchDecision(InputRoute.Blocked, top.ModalId, top.ActiveNodeId, false, false, hudOk, 0.0);
                default:
                    return new DispatchDecision(InputRoute.Blocked, top.ModalId, top.ActiveNodeId, false, false, hudOk, 0.0);
            }
        }
    }
}
