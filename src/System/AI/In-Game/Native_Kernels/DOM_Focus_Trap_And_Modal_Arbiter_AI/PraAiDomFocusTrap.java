// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — DOM Focus Trap & Modal Input Arbiter AI (Java)

package com.poodlerideadventure.systemai.domfocustrap;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public final class PraAiDomFocusTrap {

    public static final long INVALID_NODE_ID = 0xFFFFFFFFL;
    public static final int MAX_STACK_DEPTH = 16;

    public enum LayerKind {
        GAMEPLAY(0),
        HUD_TOOLBAR(10),
        INVENTORY(30),
        STORYBOOK(35),
        POODLE_SELECT(40),
        RIDER_SELECT(45),
        TOUCH_COMMANDS(50),
        PAUSE_MENU(60),
        AD_INTERSTITIAL(80),
        CRITICAL_ALERT(100);

        public final int priority;

        LayerKind(int priority) {
            this.priority = priority;
        }

        public boolean isUiMode() {
            return this != GAMEPLAY;
        }
    }

    public enum KeyKind {
        ARROW_UP, ARROW_DOWN, ARROW_LEFT, ARROW_RIGHT,
        TAB, SHIFT_TAB, ENTER, SPACE, ESCAPE, NUMPAD_JOYSTICK, GAMEPAD_A
    }

    public enum InputRoute {
        BLOCKED, GAMEPLAY_MOVE, GAMEPLAY_JUMP, UI_NAVIGATE, UI_ACTIVATE, UI_DISMISS, FOCUS_CYCLE
    }

    public record FocusNode(
        long nodeId,
        int tabIndex,
        boolean enabled,
        boolean visible,
        boolean ariaHidden,
        boolean isHudControl,
        double rectX,
        double rectY,
        double rectW,
        double rectH
    ) {
        public boolean isFocusable() {
            return enabled && visible && !ariaHidden && tabIndex >= 0 && rectW > 0.0 && rectH > 0.0;
        }
        public double centerX() { return rectX + 0.5 * rectW; }
        public double centerY() { return rectY + 0.5 * rectH; }
    }

    public static final class ModalFrame {
        public final long modalId;
        public final LayerKind kind;
        public final long restoreNodeId;
        public long activeNodeId;
        public final boolean trapFocus;
        public final boolean allowEscapeDismiss;
        public final boolean blocksGameplayArrows;
        public final boolean blocksCedellaNumpad;

        public ModalFrame(long modalId, LayerKind kind, long restoreNodeId, long initialNodeId, boolean allowEscapeDismiss) {
            this.modalId = modalId;
            this.kind = kind;
            this.restoreNodeId = restoreNodeId;
            this.activeNodeId = initialNodeId;
            this.trapFocus = kind != LayerKind.GAMEPLAY && kind != LayerKind.HUD_TOOLBAR;
            this.allowEscapeDismiss = kind != LayerKind.AD_INTERSTITIAL && allowEscapeDismiss;
            this.blocksGameplayArrows = kind.isUiMode();
            this.blocksCedellaNumpad = kind.isUiMode();
        }
    }

    public record DispatchDecision(
        InputRoute route,
        long targetModalId,
        long nextFocusNodeId,
        boolean poodleMovementAllowed,
        boolean cedellaJoystickAllowed,
        boolean hudAboveCanvasValid,
        double confidenceScore
    ) {}

    private final List<ModalFrame> frames = new ArrayList<>(MAX_STACK_DEPTH);
    private final long gameplayFocusId;
    private long transitions = 0L;

    public PraAiDomFocusTrap(long gameplayFocusId) {
        this.gameplayFocusId = gameplayFocusId;
    }

    public int depth() {
        return frames.size();
    }

    public long transitions() {
        return transitions;
    }

    public boolean isGameplayBlocked() {
        for (ModalFrame f : frames) {
            if (f.blocksGameplayArrows) {
                return true;
            }
        }
        return false;
    }

    public static boolean verifyHudAboveCanvas(List<FocusNode> nodes, double canvasTopPx) {
        if (canvasTopPx < 0.0) return false;
        for (FocusNode n : nodes) {
            if (n.isHudControl() && n.visible() && (n.rectY() + n.rectH()) > canvasTopPx + 0.5) {
                return false;
            }
        }
        return true;
    }

    public boolean pushModal(long modalId, LayerKind kind, long restoreNodeId, long initialNodeId, boolean allowEsc) {
        if (frames.size() >= MAX_STACK_DEPTH) return false;
        for (ModalFrame f : frames) {
            if (f.modalId == modalId) return false;
        }
        ModalFrame frame = new ModalFrame(modalId, kind, restoreNodeId, initialNodeId, allowEsc);
        int idx = frames.size();
        while (idx > 0 && frames.get(idx - 1).kind.priority > kind.priority) {
            idx--;
        }
        frames.add(idx, frame);
        transitions++;
        return true;
    }

    public long popModal() {
        if (frames.isEmpty()) return gameplayFocusId;
        ModalFrame popped = frames.remove(frames.size() - 1);
        transitions++;
        if (popped.restoreNodeId != INVALID_NODE_ID) return popped.restoreNodeId;
        if (!frames.isEmpty()) return frames.get(frames.size() - 1).activeNodeId;
        return gameplayFocusId;
    }

    public static long cycleFocusRing(List<FocusNode> nodes, long currentNodeId, int direction) {
        record IndexedNode(int idx, FocusNode node) {}
        List<IndexedNode> valid = new ArrayList<>();
        for (int i = 0; i < nodes.size(); i++) {
            if (nodes.get(i).isFocusable()) {
                valid.add(new IndexedNode(i, nodes.get(i)));
            }
        }
        if (valid.isEmpty()) return INVALID_NODE_ID;
        valid.sort(Comparator
            .comparingInt((IndexedNode in) -> in.node.tabIndex() > 0 ? 0 : 1)
            .thenComparingInt(in -> in.node.tabIndex() > 0 ? in.node.tabIndex() : Integer.MAX_VALUE)
            .thenComparingInt(IndexedNode::idx));

        int pos = -1;
        for (int i = 0; i < valid.size(); i++) {
            if (valid.get(i).node.nodeId() == currentNodeId) {
                pos = i;
                break;
            }
        }
        if (pos < 0) {
            return direction >= 0 ? valid.get(0).node.nodeId() : valid.get(valid.size() - 1).node.nodeId();
        }
        int next = direction >= 0
            ? (pos + 1) % valid.size()
            : (pos == 0 ? valid.size() - 1 : pos - 1);
        return valid.get(next).node.nodeId();
    }

    public static long spatialArrowTarget(List<FocusNode> nodes, long currentNodeId, KeyKind key) {
        double ux = 0.0, uy = 0.0;
        switch (key) {
            case ARROW_UP -> uy = -1.0;
            case ARROW_DOWN -> uy = 1.0;
            case ARROW_LEFT -> ux = -1.0;
            case ARROW_RIGHT -> ux = 1.0;
            default -> { return currentNodeId; }
        }
        FocusNode origin = null;
        for (FocusNode n : nodes) {
            if (n.nodeId() == currentNodeId) { origin = n; break; }
        }
        if (origin == null) return cycleFocusRing(nodes, INVALID_NODE_ID, 1);

        long bestId = currentNodeId;
        double bestCost = Double.MAX_VALUE;
        for (FocusNode cand : nodes) {
            if (cand.nodeId() == currentNodeId || !cand.isFocusable()) continue;
            double dx = cand.centerX() - origin.centerX();
            double dy = cand.centerY() - origin.centerY();
            double primary = dx * ux + dy * uy;
            if (primary <= 1.0) continue;
            double ortho = Math.abs(dx * (-uy) + dy * ux);
            double cost = primary + 2.25 * ortho + 0.002 * (dx * dx + dy * dy) / (primary + 1.0);
            if (cost < bestCost) {
                bestCost = cost;
                bestId = cand.nodeId();
            }
        }
        if (bestId == currentNodeId) {
            int step = (key == KeyKind.ARROW_UP || key == KeyKind.ARROW_LEFT) ? -1 : 1;
            return cycleFocusRing(nodes, currentNodeId, step);
        }
        return bestId;
    }

    public DispatchDecision arbitrate(KeyKind key, List<FocusNode> nodes, double canvasTopPx) {
        boolean hudOk = verifyHudAboveCanvas(nodes, canvasTopPx);
        if (!isGameplayBlocked()) {
            return switch (key) {
                case ARROW_UP, ARROW_DOWN, ARROW_LEFT, ARROW_RIGHT, NUMPAD_JOYSTICK ->
                    new DispatchDecision(InputRoute.GAMEPLAY_MOVE, 0L, gameplayFocusId, true, true, hudOk, 1.0);
                case SPACE, GAMEPAD_A ->
                    new DispatchDecision(InputRoute.GAMEPLAY_JUMP, 0L, gameplayFocusId, true, true, hudOk, 1.0);
                case TAB, SHIFT_TAB ->
                    new DispatchDecision(InputRoute.FOCUS_CYCLE, 0L,
                        cycleFocusRing(nodes, gameplayFocusId, key == KeyKind.TAB ? 1 : -1),
                        true, true, hudOk, 0.85);
                default ->
                    new DispatchDecision(InputRoute.UI_ACTIVATE, 0L, gameplayFocusId, true, true, hudOk, 0.50);
            };
        }
        ModalFrame top = frames.get(frames.size() - 1);
        return switch (key) {
            case ARROW_UP, ARROW_DOWN, ARROW_LEFT, ARROW_RIGHT -> {
                top.activeNodeId = spatialArrowTarget(nodes, top.activeNodeId, key);
                yield new DispatchDecision(InputRoute.UI_NAVIGATE, top.modalId, top.activeNodeId, false, false, hudOk, 1.0);
            }
            case TAB, SHIFT_TAB -> {
                top.activeNodeId = cycleFocusRing(nodes, top.activeNodeId, key == KeyKind.TAB ? 1 : -1);
                yield new DispatchDecision(InputRoute.FOCUS_CYCLE, top.modalId, top.activeNodeId, false, false, hudOk, 0.95);
            }
            case ENTER, SPACE, GAMEPAD_A ->
                new DispatchDecision(InputRoute.UI_ACTIVATE, top.modalId, top.activeNodeId, false, false, hudOk, 0.90);
            case ESCAPE -> {
                if (top.allowEscapeDismiss) {
                    long restored = popModal();
                    yield new DispatchDecision(InputRoute.UI_DISMISS, top.modalId, restored, false, false, hudOk, 1.0);
                }
                yield new DispatchDecision(InputRoute.BLOCKED, top.modalId, top.activeNodeId, false, false, hudOk, 0.0);
            }
            case NUMPAD_JOYSTICK ->
                new DispatchDecision(InputRoute.BLOCKED, top.modalId, top.activeNodeId, false, false, hudOk, 0.0);
        };
    }
}
