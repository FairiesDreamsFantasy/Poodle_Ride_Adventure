/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/UI_System/Audio_Controls/index.tsx
 *
 * Canonical Audio Engine & Mode Controls: Bit Mode, Synth Mode, Reverb Profile,
 * Mute / ToggleMute, Master Volume, Music Ducking, and Synth Voice triggering.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';

export function setBitMode(contextState: any, mode: any) {
  contextState.currentBitMode = mode;
}

export function setSynthMode(contextState: any, mode: any) {
  contextState.currentSynthMode = mode;
}

export function setReverbProfile(contextState: any, profile: any) {
  contextState.init();
  const isDry = !profile || !Number.isFinite(profile.gain) || profile.gain <= 0;
  contextState.currentReverbProfile = isDry ? null : profile;

  const { ctx, reverbGain, reverbDelay, reverbFeedback, reverbFilter } = contextState;
  if (!ctx || !reverbGain || !reverbDelay || !reverbFeedback || !reverbFilter) return;

  const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
  if (isDry) {
    reverbGain.gain.setTargetAtTime(0, now, 0.08);
    reverbFeedback.gain.setTargetAtTime(0, now, 0.08);
    return;
  }

  // Strictly clamp delayTime > 0.005s and < maxDelayTime (2.0s), feedback < 0.78 for BIBO stability,
  // and filterFreq below Nyquist (0.45 * sampleRate) to prevent IIR pole instability / NaN on WebKit CoreAudio.
  const safeDelay = Number.isFinite(profile.delayTime)
    ? Math.max(0.005, Math.min(1.95, profile.delayTime))
    : 0.1;
  const safeGain = Number.isFinite(profile.gain)
    ? Math.max(0, Math.min(0.95, profile.gain))
    : 0;
  const safeFeedback = Number.isFinite(profile.feedback)
    ? Math.max(0, Math.min(0.78, profile.feedback))
    : 0;
  const nyquistSafeMax = Math.max(4000, (ctx.sampleRate || 44100) * 0.45);

  reverbDelay.delayTime.setTargetAtTime(safeDelay, now, 0.1);
  reverbGain.gain.setTargetAtTime(safeGain, now, 0.1);
  reverbFeedback.gain.setTargetAtTime(safeFeedback, now, 0.1);
  if (Number.isFinite(profile.filterFreq)) {
    const safeFreq = Math.max(120, Math.min(nyquistSafeMax, profile.filterFreq));
    reverbFilter.frequency.setTargetAtTime(safeFreq, now, 0.1);
  }
}

export function setMuted(contextState: any, muted: boolean) {
  contextState.init();
  contextState.masterGain.gain.setValueAtTime(muted ? 0 : 1, contextState.ctx.currentTime);
}

export function setVolume(contextState: any, volume: number) {
  contextState.masterGain.gain.setValueAtTime(volume, contextState.ctx.currentTime);
}

export function toggleMute(contextState: any) {
  const { ctx, masterGain } = contextState;
  const now = ctx.currentTime;
  const currentVol = masterGain.gain.value;
  masterGain.gain.setValueAtTime(currentVol, now);
  masterGain.gain.linearRampToValueAtTime(currentVol > 0 ? 0 : 1, now + 0.1);
}

export function duckMusic(context: SoundContext, duration: number) {
  const { ctx, musicGain } = context;
  const now = ctx.currentTime;
  musicGain.gain.cancelScheduledValues(now);
  musicGain.gain.setValueAtTime(musicGain.gain.value, now);
  musicGain.gain.exponentialRampToValueAtTime(0.1, now + 0.1);
  musicGain.gain.setValueAtTime(0.1, now + duration);
  musicGain.gain.exponentialRampToValueAtTime(0.5, now + duration + 0.5);
}

export function playSynthVoice(
  contextState: any,
  id: number,
  freq: number,
  duration: number,
  volume: number
) {
  contextState.init();
  contextState.voiceManager.playVoice(id, freq, duration, volume);
}
