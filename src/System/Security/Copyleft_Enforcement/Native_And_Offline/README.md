# Native_And_Offline — Multi-Language Physical Media & Digital Copy Copyleft Core

Real native and offline code implementing the GNU GPL v3 Copyleft Enforcement & Physical-Media Forensics engine across multiple non-TypeScript languages:

- **`C/`**: C99 standalone library (`copyleft_core.h`, `copyleft_core.c`, `test_c_core.c`) for physical disc autoruns, FreeDOS, homebrew loaders, and embedded C engines.
- **`Cpp/`**: C++17 OOP forensic engine (`CopyleftEngine.hpp`, `CopyleftEngine.cpp`, `test_cpp_engine.cpp`).
- **`WebAssembly/`**: WebAssembly 1.0 module (`copyleft_fnv1a.wat` + `WasmCopyleftBridge.ts`) executing FNV-1a media digests & vector compliance natively inside WASM linear memory.
- **`Python/`**: Offline Python 3 forensics & mounted disc/directory scanner (`copyleft_enforcement.py`, `test_python_core.py`).
- **`Rust/`**: Memory-safe `#![no_std]`-compatible Rust crate (`Cargo.toml`, `src/lib.rs`).
- **`CSharp/`**: .NET 8 / Mono / Godot C# / Unity library (`FdfCopyleftCore.csproj`, `CopyleftEnforcementEngine.cs`).
- **`Shell_And_Batch/`**: POSIX offline scanner (`verify_offline_media.sh`) and FreeDOS offline batch verifier (`FREEDOS_VERIFY.BAT`).
- **`Makefile`**: Unified offline build and verification runner (`make all`).
