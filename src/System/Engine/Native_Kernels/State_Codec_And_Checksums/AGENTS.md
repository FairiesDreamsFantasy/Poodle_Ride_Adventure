# State_Codec_And_Checksums — Directory Protection Notice

SPDX-License-Identifier: GPL-3.0-or-later

This directory is protected under **2000% Ultra-Broad Protections** (`AGENTS.md` / `PROTECTIONS_NOTICES.md`).

## Purpose
Deterministic IEEE CRC32C (Castagnoli) and FNV-1a 64-bit checksums, unsigned/ZigZag LEB128 varint codecs, little-endian binary game-state frame serialization with integrity validation, and 64-frame rollback snapshot ring buffer.

## Constraints
- Never skip CRC32C integrity verification on deserialized snapshots.
- Keep wire formats strictly little-endian and deterministic across all polyglot implementations.
