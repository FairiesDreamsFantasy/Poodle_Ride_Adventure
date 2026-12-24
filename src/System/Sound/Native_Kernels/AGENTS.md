# Protected Native Kernels — System/Sound/Native_Kernels

## 2000% Ultra-Broad Protection Notice
All subdirectories and native polyglot DSP/acoustics kernels inside `src/System/Sound/Native_Kernels/` are protected under 2000% Ultra-Broad Craftsmanship Protections:
- `Eyring_Norris_Reverb/`: Geometry-driven Eyring-Norris-Knudsen RT60, ISO 9613-1 air absorption, image-source early reflections, Schroeder comb/allpass FDN tank, and dry-zone rules.
- `Surface_Impact_Acoustics/`: All 32 indoor/outdoor SI material constitutive parameters, impedance transmission, Hertzian contact & modal resonators, and 2-phase quadruped landing synthesis.
- `Biquad_EQ_And_Dynamics/`: Complete RBJ Audio EQ Cookbook biquads, 10-band ISO parametric EQ, lookahead soft-knee compressor/limiter, ITU-R BS.1770 K-weighting LUFS meter, and CoreAudio NaN/Inf sanitizer.
- `Spatial_HRTF_And_Echo/`: iPadOS WebKit NaN-proof 3D spatial panner, Woodworth spherical ITD/ILD, 5.1/7.1 VBAP surround, Doppler solver, and multi-tap Hermite dynamic echo (`120/250ms` & `150/300ms`).
- `FM_And_Subtractive_Synth/`: 4-operator FM synthesis (8 algorithms), PolyBLEP oscillators, exponential ADSR envelopes, ZDF SVF/Moog ladder filters, and LRU polyphonic voice allocation.
- `Audio_Buffer_And_Prosody/`: Lock-free stereo SPSC PCM ring buffer, cubic/sinc resampler, parallel formant resonators, and iPadOS `AVSpeechSynthesizer` startup stagger queue.

### Rules
- Preserve `SPDX-License-Identifier: GPL-3.0-or-later` headers on every source file.
- Never alter protected crafted character sound modules (`BarkLogic.ts`, `EmpressAbigaysGallop.ts`, Yamaha/Classic jump synths, petting volume constants).
