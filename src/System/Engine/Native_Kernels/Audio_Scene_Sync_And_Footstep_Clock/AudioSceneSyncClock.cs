// SPDX-License-Identifier: GPL-3.0-or-later
// AudioSceneSyncClock.cs — C# 12 Footstep/Gallop Audio Clock & Landing Cancellation Guard

using System;

namespace PoodleRideAdventure.Engine.AudioSync
{
    public readonly record struct AudioTrigger(
        uint BeatIndex, uint SurfaceId, ulong Token, double AudioTimeSec,
        double Gain, double PitchRatio, double ForelimbShare, double HindlimbShare);

    public sealed class FootstepAudioClock
    {
        public const double AbigayBarkYipGain = 0.5125;
        public const double PettingGainStdA = 1.040;
        public const double PettingGainAbigail = 1.050;

        public uint PoodleId { get; }
        public ulong Token { get; private set; } = 1;
        public bool Paused { get; private set; }
        private double _phaseMs;
        private uint _beatIndex;

        public FootstepAudioClock(uint poodleId)
        {
            if (poodleId is 90 or 91)
                throw new InvalidOperationException("Babylonian characters are isolated from crafted audio clocks.");
            PoodleId = poodleId;
        }

        public void SetPaused(bool paused)
        {
            Paused = paused;
            if (paused) Token++;
        }

        public void Invalidate()
        {
            Token++;
            _phaseMs = 0.0;
            _beatIndex = 0;
        }

        public AudioTrigger? BuildLanding(ulong expectedToken, uint surfaceId, double impactVzFps, double audioNowSec)
        {
            if (Paused || Token != expectedToken) return null;
            double speed = Math.Abs(impactVzFps);
            double gain = Math.Clamp(speed / 18.0, 0.22, 1.0);
            double pitch = 0.92 + 0.16 * Math.Min(1.0, speed / 22.0);
            return new AudioTrigger(0, surfaceId, expectedToken, audioNowSec + 0.002, gain, pitch, 0.62, 0.38);
        }

        public static double PettingGainForPoodle(uint poodleId) => poodleId switch
        {
            4 => PettingGainAbigail,
            1 or 2 or 3 or 5 => PettingGainStdA,
            _ => 0.0
        };
    }
}
