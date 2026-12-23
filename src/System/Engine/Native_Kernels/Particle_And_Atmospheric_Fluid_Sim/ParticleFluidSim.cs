// SPDX-License-Identifier: GPL-3.0-or-later
// ParticleFluidSim.cs — C# 12 Bounded Atmospheric Particle Pool & Lamb-Oseen Vortex Wind

using System;

namespace PoodleRideAdventure.Engine.Particles
{
    public enum ParticleKind : byte { Dust = 0, Pollen = 1, Rain = 2, TeaSteam = 3, Shimmer = 4, Splash = 5 }

    public struct Particle
    {
        public double X, Y, Z, Vx, Vy, Vz;
        public double AgeSec, LifetimeSec, Drag, Buoyancy, SizePx, Alpha;
        public ParticleKind Kind;
        public bool Active;
    }

    public sealed class AtmosphericParticlePool
    {
        private const double Gravity = 32.174;
        private readonly Particle[] _pool;
        private int _cursor;
        public int ActiveCount { get; private set; }
        public double SimTimeSec { get; private set; }
        public double BaseWindX { get; set; }
        public double BaseWindY { get; set; }
        public double GustAmp { get; set; }
        public double GustFreqHz { get; set; } = 0.25;

        public AtmosphericParticlePool(int capacity = 160)
        {
            _pool = new Particle[Math.Clamp(capacity, 16, 256)];
        }

        public void Spawn(ParticleKind kind, double x, double y, double z, double vx, double vy, double vz, double lifeSec, double sizePx = 3.0)
        {
            if (lifeSec <= 1e-6) return;
            int slot = _cursor;
            for (int i = 0; i < _pool.Length; i++)
            {
                int probe = (_cursor + i) % _pool.Length;
                if (!_pool[probe].Active) { slot = probe; break; }
            }
            var (drag, buoy) = kind switch
            {
                ParticleKind.TeaSteam => (1.8, Gravity + 2.4),
                ParticleKind.Pollen => (2.6, Gravity - 0.8),
                ParticleKind.Shimmer => (1.2, Gravity + 1.1),
                ParticleKind.Rain => (0.25, 0.0),
                ParticleKind.Splash => (0.65, 0.0),
                _ => (1.45, Gravity * 0.68)
            };
            _pool[slot] = new Particle
            {
                X = x, Y = y, Z = z, Vx = vx, Vy = vy, Vz = vz,
                LifetimeSec = lifeSec, Drag = drag, Buoyancy = buoy,
                SizePx = Math.Max(0.5, sizePx), Alpha = 1.0, Kind = kind, Active = true
            };
            _cursor = (slot + 1) % _pool.Length;
        }

        public void Step(double dtSec)
        {
            SimTimeSec += dtSec;
            int alive = 0;
            for (int i = 0; i < _pool.Length; i++)
            {
                ref var p = ref _pool[i];
                if (!p.Active) continue;
                p.AgeSec += dtSec;
                if (p.AgeSec >= p.LifetimeSec) { p.Active = false; p.Alpha = 0; continue; }

                double gust = GustAmp * Math.Sin(2.0 * Math.PI * GustFreqHz * SimTimeSec + 0.04 * p.X);
                double wx = BaseWindX + gust;
                double wy = BaseWindY + 0.35 * gust;

                p.Vx += (-p.Drag * (p.Vx - wx)) * dtSec;
                p.Vy += (-p.Drag * (p.Vy - wy)) * dtSec;
                p.Vz += (-p.Drag * p.Vz + (p.Buoyancy - Gravity)) * dtSec;
                p.X += p.Vx * dtSec;
                p.Y += p.Vy * dtSec;
                p.Z += p.Vz * dtSec;
                if (p.Z < 0.0) { p.Z = 0.0; if (p.Vz < 0.0) p.Vz *= -0.25; }
                double t = p.AgeSec / p.LifetimeSec;
                p.Alpha = Math.Clamp(t < 0.15 ? t / 0.15 : 1.0 - (t - 0.15) / 0.85, 0.0, 1.0);
                alive++;
            }
            ActiveCount = alive;
        }
    }
}
