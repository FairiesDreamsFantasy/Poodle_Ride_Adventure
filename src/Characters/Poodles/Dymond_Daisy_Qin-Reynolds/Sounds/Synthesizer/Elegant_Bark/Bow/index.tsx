/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Dymond Daisy Qin-Reynolds: Elegant "BOW" Synthesizer
 */

export function playDymondBow(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  disableInternalEcho: boolean = false,
  isInternalReverbEnabled: boolean = false
) {
  const now = ctx.currentTime;
  const duration = 0.15;
  const volume = 0.55;

  const playSingleBow = (delay: number, baseVol: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = createPanner(x, y, z);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(500, now + delay); // Warm tone (lower than Abigay)
    osc.frequency.exponentialRampToValueAtTime(900, now + delay + 0.03);
    osc.frequency.exponentialRampToValueAtTime(280, now + delay + 0.13);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, now + delay);
    filter.Q.setValueAtTime(4, now + delay);
    
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(baseVol, now + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.13);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    panner.connect(sfxGain);
    
    osc.start(now + delay);
    osc.stop(now + delay + duration);
  };

  playSingleBow(0, volume);

  if (!disableInternalEcho) {
    const echoVolume = isInternalReverbEnabled ? volume * 0.6 : volume * 0.4;
    playSingleBow(0.15, echoVolume);
    playSingleBow(0.30, echoVolume * 0.5);
  }
}
