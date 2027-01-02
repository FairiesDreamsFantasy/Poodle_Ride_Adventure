#!/usr/bin/env bash
# @license SPDX-License-Identifier: GPL-3.0-or-later
# Generates 8 kHz 8-bit unsigned PCM spoken English clips (espeak-ng en-gb-x-rp+f1)
# embedded as a pure C header (voice_pcm.h) for YM2612 Channel 6 DAC self-voicing
# on real Sega Mega Drive / Genesis hardware via Mega EverDrive.
set -euo pipefail

OUT_HEADER="${1:-voice_pcm.h}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

CLIPS=(
  "voice_welcome|Poodle Ride Adventure. Level zero, Rasta Manor."
  "voice_abigay|Abigay Rose Kone"
  "voice_anninne|Anninne Amelia Rose Julisus"
  "voice_dymond|Dymond Daisy Qin Reynolds"
  "voice_abigail|Abigail Marigold Kenyatta"
  "voice_foyer|Floor Foyer"
  "voice_skyramp|Sky Ramp, nineteen point five feet"
  "voice_garden|Garden, north wind chimes"
  "voice_dishwasher|Dishwasher Room, hot water supply on"
  "voice_pet|Good poodle"
)

HAVE_SPEECH=0
if command -v espeak-ng >/dev/null 2>&1 && command -v sox >/dev/null 2>&1; then
  HAVE_SPEECH=1
fi

{
  echo "/* Auto-generated 8 kHz 8-bit unsigned PCM Self-Voicing Bank for YM2612 DAC */"
  echo "#ifndef PRA_MD_VOICE_PCM_H"
  echo "#define PRA_MD_VOICE_PCM_H"
  echo "#include <stdint.h>"
  echo ""
} > "${OUT_HEADER}"

for entry in "${CLIPS[@]}"; do
  name="${entry%%|*}"
  text="${entry#*|}"
  raw_file="${TMP_DIR}/${name}.u8"

  if [ "${HAVE_SPEECH}" -eq 1 ]; then
    wav_file="${TMP_DIR}/${name}.wav"
    espeak-ng -v en-gb-x-rp+f1 -s 165 -w "${wav_file}" "${text}" 2>/dev/null \
      || espeak-ng -v en-gb+f1 -s 165 -w "${wav_file}" "${text}" 2>/dev/null \
      || espeak-ng -v en -s 165 -w "${wav_file}" "${text}"
    sox "${wav_file}" -r 8000 -c 1 -b 8 -e unsigned-integer -t raw "${raw_file}" norm -1
  else
    # Pure deterministic tonal fallback if host lacks espeak-ng/sox
    python3 -c '
import math, sys
out = bytearray()
for i in range(1600):
    v = int(128 + 70 * math.sin(2.0 * math.pi * 440.0 * i / 8000.0) * math.exp(-i / 600.0))
    out.append(max(0, min(255, v)))
open(sys.argv[1], "wb").write(out)
' "${raw_file}"
  fi

  python3 -c '
import sys
name, path = sys.argv[1], sys.argv[2]
data = open(path, "rb").read()
print(f"static const uint8_t {name}_pcm[{len(data)}] = {{")
for i in range(0, len(data), 16):
    chunk = ", ".join(f"0x{b:02X}" for b in data[i:i+16])
    print(f"  {chunk},")
print("};")
print(f"#define {name.upper()}_LEN {len(data)}U\n")
' "${name}" "${raw_file}" >> "${OUT_HEADER}"
done

echo "#endif /* PRA_MD_VOICE_PCM_H */" >> "${OUT_HEADER}"
echo "[PRA MegaDrive Voice] Generated ${OUT_HEADER} (espeak-ng=${HAVE_SPEECH})"
