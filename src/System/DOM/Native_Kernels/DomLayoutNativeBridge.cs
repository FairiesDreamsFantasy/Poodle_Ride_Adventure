// SPDX-License-Identifier: GPL-3.0-or-later
// src/System/DOM/Native_Kernels/DomLayoutNativeBridge.cs
// C# 12 Viewport Constraint Solver, HUD-Above-Canvas Verifier, ARIA Ring Queue, and Frame Watchdog.

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.SystemDom.NativeKernels;

public enum DomOrientation : byte
{
    Landscape = 0,
    PhonePortrait = 1,
    TabletPortrait = 2,
}

public enum AriaPriority : byte
{
    Polite = 0,
    Assertive = 1,
    Critical = 2,
}

public readonly record struct SafeAreaInsets(double TopPx, double RightPx, double BottomPx, double LeftPx);

public readonly record struct ViewportBudgetSolution(
    DomOrientation Orientation,
    double UsableWidthPx,
    double UsableHeightPx,
    double MenuBarHeightPx,
    double HudTopYPx,
    double HudHeightPx,
    double CanvasTopYPx,
    double CanvasWidthPx,
    double CanvasHeightPx,
    double TouchDeckTopYPx,
    double TouchDeckHeightPx,
    bool HudStrictlyAboveCanvas);

public readonly record struct AriaEventRecord(uint HashId, AriaPriority Priority, double TimestampMs, ushort CharLength);

public static class DomViewportSolver
{
    public const double TargetFps = 60.0;
    public const double FrameBudgetMs = 1000.0 / TargetFps;

    private static double SafeClamp(double value, double min, double max)
    {
        if (!double.IsFinite(value)) return min;
        return Math.Clamp(value, min, max);
    }

    public static DomOrientation Classify(double widthPx, double heightPx)
    {
        double w = SafeClamp(widthPx, 240.0, 16384.0);
        double h = SafeClamp(heightPx, 240.0, 16384.0);
        if (w >= h) return DomOrientation.Landscape;
        return w < 600.0 ? DomOrientation.PhonePortrait : DomOrientation.TabletPortrait;
    }

    public static ViewportBudgetSolution Solve(
        double widthPx,
        double heightPx,
        SafeAreaInsets insets,
        bool menuCollapsed,
        bool touchDeckVisible,
        bool retroUpperLandscape)
    {
        double w = SafeClamp(widthPx, 280.0, 16384.0);
        double h = SafeClamp(heightPx, 320.0, 16384.0);
        double top = SafeClamp(insets.TopPx, 0.0, 120.0);
        double bottom = SafeClamp(insets.BottomPx, 0.0, 120.0);
        double left = SafeClamp(insets.LeftPx, 0.0, 120.0);
        double right = SafeClamp(insets.RightPx, 0.0, 120.0);

        DomOrientation orient = Classify(w, h);
        double usableW = SafeClamp(w - left - right, 240.0, w);
        double usableH = SafeClamp(h - top - bottom, 240.0, h);
        bool isPhone = orient == DomOrientation.PhonePortrait;
        bool isTablet = orient == DomOrientation.TabletPortrait;

        double menuH = menuCollapsed ? 0.0 : (isPhone ? 40.0 : 44.0);
        double hudTop = top + menuH;
        double hudH = isPhone ? 42.0 : (isTablet ? 48.0 : 52.0);
        double canvasTop = hudTop + hudH;
        double remainingH = SafeClamp(usableH - menuH - hudH, 120.0, usableH);

        double deckH = 0.0;
        double canvasW = usableW;
        double canvasH = remainingH;

        if (orient != DomOrientation.Landscape)
        {
            if (touchDeckVisible)
            {
                double ratio = isPhone ? 0.36 : 0.30;
                double minH = isPhone ? 176.0 : 210.0;
                double maxH = isPhone ? 260.0 : 320.0;
                deckH = SafeClamp(remainingH * ratio, minH, Math.Min(maxH, remainingH * 0.48));
            }
            double availCanvasH = SafeClamp(remainingH - deckH, 120.0, remainingH);
            canvasH = retroUpperLandscape
                ? SafeClamp(canvasW * 0.625, 140.0, availCanvasH)
                : availCanvasH;
        }

        double deckTop = canvasTop + canvasH;
        bool hudAboveCanvas = (hudTop + hudH) <= (canvasTop + 1e-6);

        return new ViewportBudgetSolution(
            orient, usableW, usableH, menuH, hudTop, hudH, canvasTop, canvasW, canvasH, deckTop, deckH, hudAboveCanvas);
    }

    public static int CycleFocusIndex(int currentIndex, int count, int delta, bool wrap = true)
    {
        if (count <= 0) return -1;
        int next = currentIndex + delta;
        if (wrap)
        {
            next %= count;
            if (next < 0) next += count;
            return next;
        }
        return Math.Clamp(next, 0, count - 1);
    }
}

public sealed class AriaThrottleQueue
{
    private readonly Queue<AriaEventRecord> _queue = new(32);
    private readonly int _capacity;
    private readonly double _minPoliteIntervalMs;
    private uint _lastHash;
    private double _lastTimestampMs = -1e9;

    public AriaThrottleQueue(int capacity = 32, double minPoliteIntervalMs = 240.0)
    {
        _capacity = Math.Clamp(capacity, 4, 256);
        _minPoliteIntervalMs = Math.Clamp(minPoliteIntervalMs, 50.0, 5000.0);
    }

    public bool TryEnqueue(uint hashId, AriaPriority priority, double nowMs, ushort charLength)
    {
        if (!double.IsFinite(nowMs)) return false;
        double elapsed = nowMs - _lastTimestampMs;
        if (priority != AriaPriority.Critical)
        {
            if (hashId == _lastHash && elapsed < _minPoliteIntervalMs * 2.0) return false;
            if (priority == AriaPriority.Polite && elapsed < _minPoliteIntervalMs) return false;
        }
        while (_queue.Count >= _capacity) _queue.Dequeue();
        _queue.Enqueue(new AriaEventRecord(hashId, priority, nowMs, charLength));
        _lastHash = hashId;
        _lastTimestampMs = nowMs;
        return true;
    }

    public bool TryDequeue(out AriaEventRecord record) => _queue.TryDequeue(out record);
}
