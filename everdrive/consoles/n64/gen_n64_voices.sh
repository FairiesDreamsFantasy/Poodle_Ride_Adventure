#!/usr/bin/env bash
# @license SPDX-License-Identifier: GPL-3.0-or-later
# Generates 22.05 kHz 16-bit mono WAV assets for Nintendo 64 EverDrive 64 ROM:
#   - English RP Female 1 self-voicing speech clips via espeak-ng
#   - Mathematically synthesized 1-2-3 gallop hoofbeats, pitch-scaled BOW barks,
#     and amplified petting audio (converted to hardware VADPCM .wav64 by audioconv64).
set -euo pipefail

OUT_DIR="${1:-assets_wav}"
mkdir -p "${OUT_DIR}"

SPEECH_CLIPS=(
  "welcome|Poodle Ride Adventure for Nintendo 64. Level zero, Rasta Manor. Press Z or L for spoken status."
  "abigay|Abigay Rose Kone. Standard A four hundred millisecond gallop."
  "anninne|Anninne Amelia Rose Julisus. Shiny tan coat, horizontal diamond charm."
  "dymond|Dymond Daisy Qin Reynolds. Warm peach tone, noble stance."
  "abigail|Abigail Marigold Kenyatta. Standard double A three hundred millisecond gallop."
  "foyer|Floor Foyer. Pink and white ceramic tiles. Sky Ramp nineteen point five feet to the north."
  "skyramp|Sky Ramp portal. Nineteen point five feet wide."
  "garden|Simulated Garden Area. Wind chimes to the north, subway entrance to the south."
  "dishwasher|Dishwasher Room. Insulated pipes. Red valve reads: Hot water supply, ON."
  "pet|Good poodle! Warm and dry nose, head steady and proud."
  "compass_n|Facing North."
  "compass_e|Facing East."
  "compass_s|Facing South."
  "compass_w|Facing West."
)

HAVE_ESPEAK=0
if command -v espeak-ng >/dev/null 2>&1; then
  HAVE_ESPEAK=1
fi

for entry in "${SPEECH_CLIPS[@]}"; do
  name="${entry%%|*}"
  text="${entry#*|}"
  wav_out="${OUT_DIR}/${name}.wav"
  if [ "${HAVE_ESPEAK}" -eq 1 ]; then
    tmp_wav="${OUT_DIR}/.${name}_raw.wav"
    espeak-ng -v en-gb-x-rp+f1 -s 160 -w "${tmp_wav}" "${text}" 2>/dev/null \
      || espeak-ng -v en-gb+f1 -s 160 -w "${tmp_wav}" "${text}" 2>/dev/null \
      || espeak-ng -v en -s 160 -w "${tmp_wav}" "${text}"
    if command -v sox >/dev/null 2>&1; then
      sox "${tmp_wav}" -r 22050 -c 1 -b 16 "${wav_out}" norm -1
      rm -f "${tmp_wav}"
    else
      mv "${tmp_wav}" "${wav_out}"
    fi
  else
    python3 -c '
import math, struct, sys, wave
sr = 22050
n = int(sr * 0.25)
with wave.open(sys.argv[1], "wb") as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr)
    frames = bytearray()
    for i in range(n):
        v = int(16000 * math.sin(2*math.pi*440*i/sr) * math.exp(-i/(sr*0.09)))
        frames += struct.pack("<h", v)
    wf.writeframes(bytes(frames))
' "${wav_out}"
  fi
done

# Mathematically synthesize 4 pitch-scaled BOW Elegant Barks, 3 gallop hoofbeats, and petting SFX
python3 - "${OUT_DIR}" <<'PYEOF'
import math, os, struct, sys, wave

out_dir = sys.argv[1]
SR = 22050

def write_wav(path, samples):
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        data = bytearray()
        for s in samples:
            clamped = max(-32767, min(32767, int(s * 32767.0)))
            data += struct.pack("<h", clamped)
        wf.writeframes(bytes(data))

# 4 explicit pitch-scaled BOW Elegant Barks (2.5% above baseline amplitude = 0.5125)
# 0: Abigay, 1: Anninne-Amelia, 2: Dymond, 3: Abigail
bark_freqs = [
    (410.0, 290.0),  # Abigay Rose Kone
    (480.0, 345.0),  # Anninne-Amelia Rose Julisus
    (360.0, 255.0),  # Dymond Daisy Qin-Reynolds (warm tone)
    (445.0, 315.0),  # Abigail Marigold Kenyatta
]
for idx, (f_hi, f_lo) in enumerate(bark_freqs):
    dur = 0.19
    n = int(SR * dur)
    phase = 0.0
    samps = []
    for i in range(n):
        t = i / SR
        u = t / dur
        freq = f_hi * (1.0 - 0.35 * u) if u < 0.35 else f_lo * (1.0 - 0.18 * (u - 0.35))
        phase += 2.0 * math.pi * freq / SR
        env = math.sin(math.pi * min(1.0, u / 0.15)) if u < 0.15 else math.exp(-(u - 0.15) * 4.5)
        sig = 0.5125 * env * (0.68 * math.sin(phase) + 0.24 * math.sin(2.0 * phase) + 0.08 * math.sin(3.0 * phase))
        samps.append(sig)
    write_wav(os.path.join(out_dir, f"bark_{idx}.wav"), samps)

# 1-2-3 Ceramic Floor Foyer Hoofbeats
beat_freqs = [210.0, 255.0, 185.0]
for idx, bf in enumerate(beat_freqs):
    dur = 0.075
    n = int(SR * dur)
    samps = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 48.0)
        sig = 0.45 * env * (0.7 * math.sin(2.0 * math.pi * bf * t) + 0.3 * math.sin(2.0 * math.pi * bf * 2.7 * t))
        samps.append(sig)
    write_wav(os.path.join(out_dir, f"gallop_{idx}.wav"), samps)

# Amplified Petting Sound (1.04x / 1.05x clear gentle stroke)
dur = 0.26
n = int(SR * dur)
samps = []
for i in range(n):
    t = i / SR
    env = math.sin(math.pi * t / dur)
    sig = 0.42 * env * (0.6 * math.sin(2.0 * math.pi * 520.0 * t) + 0.4 * math.sin(2.0 * math.pi * 780.0 * t))
    samps.append(sig)
write_wav(os.path.join(out_dir, "pet_sfx.wav"), samps)
PYEOF

echo "[PRA N64 Voice] Generated WAV voice & SFX bank in ${OUT_DIR} (espeak-ng=${HAVE_ESPEAK})"
