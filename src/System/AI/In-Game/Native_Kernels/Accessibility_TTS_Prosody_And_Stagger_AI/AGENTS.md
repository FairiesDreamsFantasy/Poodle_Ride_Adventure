# Accessibility TTS Prosody & Stagger AI — Directory Protections

<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

## Scope & Scientific Purpose
This directory (`src/System/AI/In-Game/Native_Kernels/Accessibility_TTS_Prosody_And_Stagger_AI/`) provides the multi-language speech prosody, cadence chunking, and iPadOS/WebKit `speechSynthesis` stagger state machine (`pra_ai_tts_*`):
1. **iPadOS Stagger & Cooldown State Machine**: Guarantees at least `180 ms` spacing between consecutive `speechSynthesis.speak()` / `AVSpeechSynthesizer` calls to prevent Safari/WebKit audio drop-outs, with bounded exponential backoff retries on stalled utterances.
2. **Punctuation Cadence & Clause Timing Estimator**: Computes natural pause durations (`,` = `140 ms`, `;`/`:` = `220 ms`, `.`/`!`/`?` = `340 ms`) and syllable-adjusted utterance durations.
3. **Prosody Pitch & Rate Envelope Mapper**: Maps narrative moods (Storybook Calm, Navigation Alert, Landmark Discovery, Urgent Obstacle, Celebration) to calibrated rate (`0.75x–1.35x`) and pitch (`0.85x–1.20x`) bounds.
4. **Screen-Reader Verbosity Filter**: Filters utterance priority against Concise, Balanced, and Detailed accessibility profiles.

## 2000% Ultra-Broad Protection Rules
- **Unique C11 Prefix**: All exported C11 symbols use `pra_ai_tts_*`.
- **Full Polyglot Parity**: All 11 language files are protected scientific crafts.
