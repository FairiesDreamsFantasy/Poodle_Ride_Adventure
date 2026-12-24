# Core Decision Tree & Utility Engine AI — Directory Protections

<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

## Scope & Scientific Purpose
This directory (`src/System/AI/In-Game/Native_Kernels/Core_Decision_Tree_And_Utility_Engine_AI/`) implements the multi-language scientific decision engine (`pra_ai_util_*`) powering In-Game AI arbitration:
1. **Generalized Utility Response Curves**: Linear, Quadratic/Polynomial, Logistic Sigmoid, Exponential Decay, and Inverse-Bell scoring curves bounded cleanly to $[0, 1]$.
2. **Dave Mark Compensation Factor**: Compensated geometric utility aggregation $u_{\text{comp}} = u + (1 - u) \cdot \left(1 - \frac{1}{n}\right) \cdot u$ preventing multi-consideration underflow.
3. **Deterministic Blackboard Priority Arbiter**: Hysteresis-guarded action selection preventing frame-to-frame oscillation when candidate utility scores are nearly tied.
4. **8-State Markov Chain Predictor & Bayesian Belief Updater**: Discrete transition matrix propagation and Laplace-smoothed Bayesian posterior normalization.

## 2000% Ultra-Broad Protection Rules
- **Zero-Fallback Policy**: Every action ID and belief hypothesis must be explicitly scored without silent fallbacks.
- **Unique C11 Prefix**: All exported C11 functions use `pra_ai_util_*`.
- **Full Polyglot Parity**: All 11 language files (`.h`, `.c`, `.hpp`, `.cpp`, `.cs`, `.wat`, `.rs`, `.py`, `.go`, `.java`, `.swift`) are protected crafts.
