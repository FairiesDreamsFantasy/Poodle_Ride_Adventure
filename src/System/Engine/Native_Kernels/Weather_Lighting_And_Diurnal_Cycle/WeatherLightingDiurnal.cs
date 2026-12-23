// SPDX-License-Identifier: GPL-3.0-or-later
// WeatherLightingDiurnal.cs — C# 12 Solar Ephemeris, Night Mode (16:00-03:00), and Wetness

using System;

namespace PoodleRideAdventure.Engine.Environment
{
    public enum WeatherKind { Clear = 0, Overcast = 1, LightRain = 2, HeavyRain = 3, MorningMist = 4 }

    public readonly record struct SolarPosition(double DeclinationDeg, double HourAngleDeg, double ElevationDeg, double AzimuthDeg, double AirMass);
    public readonly record struct LightingState(double AmbientLuminance, double SunIntensity, double ColorTempKelvin, double R, double G, double B, double BlueAttenuation, bool StorybookNightMode);

    public static class DiurnalLightingEngine
    {
        private const double Deg2Rad = Math.PI / 180.0;
        private const double Rad2Deg = 180.0 / Math.PI;

        public static bool IsStorybookNightMode(int hour24, int minute)
        {
            if (hour24 < 0 || hour24 > 23 || minute < 0 || minute > 59) return false;
            return hour24 >= 16 || hour24 < 3 || (hour24 == 3 && minute == 0);
        }

        public static SolarPosition ComputeSolarPosition(int dayOfYear, double localSolarHour, double latitudeDeg)
        {
            int d = Math.Clamp(dayOfYear, 1, 366);
            double lat = Math.Clamp(latitudeDeg, -89.9, 89.9);
            double decl = 23.44 * Math.Sin(Deg2Rad * (360.0 / 365.0) * (284 + d));
            double ha = 15.0 * (localSolarHour - 12.0);
            double latR = lat * Deg2Rad, decR = decl * Deg2Rad, haR = ha * Deg2Rad;
            double sinEl = Math.Clamp(Math.Sin(latR) * Math.Sin(decR) + Math.Cos(latR) * Math.Cos(decR) * Math.Cos(haR), -1.0, 1.0);
            double elR = Math.Asin(sinEl);
            double elDeg = elR * Rad2Deg;
            double az = 180.0;
            double cosEl = Math.Cos(elR);
            if (Math.Abs(cosEl) > 1e-6)
            {
                double cosAz = Math.Clamp((Math.Sin(decR) - sinEl * Math.Sin(latR)) / (cosEl * Math.Cos(latR)), -1.0, 1.0);
                az = Math.Acos(cosAz) * Rad2Deg;
                if (ha > 0.0) az = 360.0 - az;
            }
            double am = elDeg > 0.5 ? 1.0 / (sinEl + 0.50572 * Math.Pow(elDeg + 6.07995, -1.6364)) : 38.0;
            return new SolarPosition(decl, ha, elDeg, az, am);
        }

        public static (double R, double G, double B) KelvinToRgb(double kelvin)
        {
            double t = Math.Clamp(kelvin, 1000.0, 40000.0) / 100.0;
            double r, g, b;
            if (t <= 66.0)
            {
                r = 255.0;
                g = 99.4708025861 * Math.Log(t) - 161.1195681661;
                b = t <= 19.0 ? 0.0 : 138.5177312231 * Math.Log(t - 10.0) - 305.0447927307;
            }
            else
            {
                r = 329.698727446 * Math.Pow(t - 60.0, -0.1332047592);
                g = 288.1221695283 * Math.Pow(t - 60.0, -0.0755148492);
                b = 255.0;
            }
            return (Math.Clamp(r / 255.0, 0.0, 1.0), Math.Clamp(g / 255.0, 0.0, 1.0), Math.Clamp(b / 255.0, 0.0, 1.0));
        }

        public static LightingState EvaluateLighting(int hour24, int minute, int dayOfYear, double latitudeDeg, WeatherKind weather)
        {
            var sun = ComputeSolarPosition(dayOfYear, hour24 + minute / 60.0, latitudeDeg);
            double trans = weather switch
            {
                WeatherKind.Overcast => 0.62,
                WeatherKind.LightRain => 0.50,
                WeatherKind.HeavyRain => 0.34,
                WeatherKind.MorningMist => 0.72,
                _ => 1.0
            };
            double dayFrac = Math.Clamp((sun.ElevationDeg + 6.0) / 36.0, 0.0, 1.0);
            double sunInt = sun.ElevationDeg > 0.0 ? Math.Clamp(Math.Sin(sun.ElevationDeg * Deg2Rad), 0.0, 1.0) * trans : 0.0;
            double ambient = Math.Clamp(0.14 + 0.76 * dayFrac * (0.45 + 0.55 * trans), 0.0, 1.0);
            double kelvin = 2700.0 + 3800.0 * Math.Clamp(sun.ElevationDeg / 45.0, 0.0, 1.0);
            bool night = IsStorybookNightMode(hour24, minute);
            double blueAtten = night ? 0.42 : 1.0;
            if (night && kelvin > 2900.0) kelvin = 2900.0;
            var (r, g, b) = KelvinToRgb(kelvin);
            return new LightingState(ambient, sunInt, kelvin, r, g, b * blueAtten, blueAtten, night);
        }

        public static double FogVisibilityFactor(double distanceFt, double densityPerFt, bool squaredExp = true)
        {
            if (distanceFt <= 0.0 || densityPerFt <= 0.0) return 1.0;
            double x = distanceFt * densityPerFt;
            return Math.Clamp(squaredExp ? Math.Exp(-(x * x)) : Math.Exp(-x), 0.0, 1.0);
        }
    }
}
