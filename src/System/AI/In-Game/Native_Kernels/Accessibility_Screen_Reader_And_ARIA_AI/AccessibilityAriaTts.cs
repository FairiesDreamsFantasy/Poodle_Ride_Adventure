// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.AI.AccessibilityAria
{
    public enum AriaPoliteness : byte { Polite = 0, Assertive = 1, Emergency = 2 }
    public enum CompassSector : byte { N = 0, NE = 1, E = 2, SE = 3, S = 4, SW = 5, W = 6, NW = 7 }

    public readonly record struct AriaUtterance(
        ulong SemanticHash,
        uint CategoryId,
        AriaPoliteness Politeness,
        double QueuedAtMs,
        double EstimatedDurationMs,
        ushort CharCount
    );

    public readonly record struct ContrastAudit(
        double Ratio,
        bool PassesAaNormal,
        bool PassesAaLarge,
        bool PassesAaaNormal
    );

    public sealed class AriaLiveScheduler
    {
        public const int MaxQueue = 32;
        public const double IpadosMinStaggerMs = 180.0;
        public const double MinTouchTargetPx = 44.0;

        private readonly List<AriaUtterance> _queue = new(MaxQueue);
        private readonly Dictionary<ulong, double> _recentSpoken = new();
        private readonly double _cooldownMs;
        private readonly double _minStaggerMs;
        private double _nextAllowedMs;
        public uint SuppressedDuplicates { get; private set; }

        public AriaLiveScheduler(double dedupCooldownMs = 1800.0, double minStaggerMs = IpadosMinStaggerMs)
        {
            _cooldownMs = double.IsFinite(dedupCooldownMs) && dedupCooldownMs >= 0.0 ? dedupCooldownMs : 1800.0;
            _minStaggerMs = double.IsFinite(minStaggerMs) && minStaggerMs >= IpadosMinStaggerMs ? minStaggerMs : IpadosMinStaggerMs;
        }

        public static ulong Fnv1a64(ReadOnlySpan<byte> bytes)
        {
            ulong h = 14695981039346656037ul;
            foreach (byte b in bytes)
            {
                h ^= b;
                h *= 1099511628211ul;
            }
            return h;
        }

        private bool IsDuplicate(ulong hash, double nowMs)
        {
            if (_recentSpoken.TryGetValue(hash, out double lastMs) && (nowMs - lastMs) < _cooldownMs)
                return true;
            foreach (var u in _queue)
                if (u.SemanticHash == hash) return true;
            return false;
        }

        public bool Enqueue(ulong hash, uint categoryId, AriaPoliteness politeness, double nowMs, double estMs, ushort charCount)
        {
            if (!double.IsFinite(nowMs)) return false;
            if (politeness != AriaPoliteness.Emergency && IsDuplicate(hash, nowMs))
            {
                SuppressedDuplicates++;
                return false;
            }
            if (politeness == AriaPoliteness.Emergency) _queue.Clear();
            if (_queue.Count >= MaxQueue)
            {
                int dropIdx = 0;
                for (int i = 1; i < _queue.Count; i++)
                    if (_queue[i].Politeness < _queue[dropIdx].Politeness) dropIdx = i;
                if (_queue[dropIdx].Politeness > politeness) return false;
                _queue.RemoveAt(dropIdx);
            }
            double safeEst = double.IsFinite(estMs) && estMs > 50.0 ? estMs : 450.0;
            var item = new AriaUtterance(hash, categoryId, politeness, nowMs, safeEst, charCount);
            int idx = _queue.Count;
            while (idx > 0 && _queue[idx - 1].Politeness < politeness) idx--;
            _queue.Insert(idx, item);
            return true;
        }

        public AriaUtterance? PollNext(double nowMs)
        {
            if (_queue.Count == 0 || !double.IsFinite(nowMs)) return null;
            if (_queue[0].Politeness != AriaPoliteness.Emergency && nowMs < _nextAllowedMs) return null;
            var next = _queue[0];
            _queue.RemoveAt(0);
            _recentSpoken[next.SemanticHash] = nowMs;
            _nextAllowedMs = nowMs + _minStaggerMs;
            return next;
        }

        public void CancelAll() => _queue.Clear();

        public static double EstimateSpeechMs(uint chars, uint commas, uint stops, double rate = 1.0)
        {
            double r = double.IsFinite(rate) && rate >= 0.4 && rate <= 3.0 ? rate : 1.0;
            double total = (chars * 62.0) / r + (commas * 160.0 + stops * 320.0) / Math.Sqrt(r);
            return Math.Max(IpadosMinStaggerMs, total);
        }

        private static double SrgbLinear(byte c)
        {
            double s = c / 255.0;
            return s <= 0.03928 ? s / 12.92 : Math.Pow((s + 0.055) / 1.055, 2.4);
        }

        public static ContrastAudit AuditContrast(byte br, byte bg, byte bb, byte fr, byte fg, byte fb)
        {
            double l1 = 0.2126 * SrgbLinear(br) + 0.7152 * SrgbLinear(bg) + 0.0722 * SrgbLinear(bb);
            double l2 = 0.2126 * SrgbLinear(fr) + 0.7152 * SrgbLinear(fg) + 0.0722 * SrgbLinear(fb);
            double ratio = (Math.Max(l1, l2) + 0.05) / (Math.Min(l1, l2) + 0.05);
            return new ContrastAudit(ratio, ratio >= 4.5, ratio >= 3.0, ratio >= 7.0);
        }

        public static bool TouchTargetAccessible(double widthPx, double heightPx) =>
            double.IsFinite(widthPx) && double.IsFinite(heightPx)
            && widthPx >= MinTouchTargetPx && heightPx >= MinTouchTargetPx;
    }

    public sealed class CompassHysteresisTracker
    {
        private readonly double _hysteresisDeg;
        private bool _initialized;
        public CompassSector CurrentSector { get; private set; } = CompassSector.N;

        public CompassHysteresisTracker(double hysteresisDeg = 4.0)
        {
            _hysteresisDeg = Math.Clamp(double.IsFinite(hysteresisDeg) ? hysteresisDeg : 4.0, 0.0, 15.0);
        }

        public CompassSector? Update(double headingDeg)
        {
            if (!double.IsFinite(headingDeg)) return null;
            double deg = headingDeg % 360.0;
            if (deg < 0.0) deg += 360.0;
            var raw = (CompassSector)(((int)Math.Floor((deg + 22.5) / 45.0)) & 7);
            if (!_initialized)
            {
                CurrentSector = raw;
                _initialized = true;
                return CurrentSector;
            }
            double center = (int)CurrentSector * 45.0;
            double delta = ((deg - center + 540.0) % 360.0) - 180.0;
            if (delta < -180.0) delta += 360.0;
            if (Math.Abs(delta) <= 22.5 + _hysteresisDeg) return null;
            if (raw != CurrentSector)
            {
                CurrentSector = raw;
                return CurrentSector;
            }
            return null;
        }
    }
}
