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

interface AppliedReverbSnapshot {
  isDry: boolean;
  delayTime: number;
  gain: number;
  feedback: number;
  filterFreq: number;
}

const lastAppliedReverbByCtx = new WeakMap<AudioContext, AppliedReverbSnapshot>();
const REVERB_EPSILON = 1e-4;
const REVERB_SMOOTH_TAU_SEC = 0.02;

export function setReverbProfile(contextState: any, profile: any) {
  contextState.init();
  const isDry = !profile || !Number.isFinite(profile.gain) || profile.gain <= 0;
  contextState.currentReverbProfile = isDry ? null : profile;

  const { ctx, reverbGain, reverbDelay, reverbFeedback, reverbFilter } = contextState;
  if (!ctx || !reverbGain || !reverbDelay || !reverbFeedback || !reverbFilter) return;

  const prev = lastAppliedReverbByCtx.get(ctx);
  const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;

  if (isDry) {
    if (prev && prev.isDry) return;
    lastAppliedReverbByCtx.set(ctx, {
      isDry: true,
      delayTime: prev?.delayTime ?? 0.1,
      gain: 0,
      feedback: 0,
      filterFreq: prev?.filterFreq ?? 2000,
    });
    reverbGain.gain.setTargetAtTime(0, now, REVERB_SMOOTH_TAU_SEC);
    reverbFeedback.gain.setTargetAtTime(0, now, REVERB_SMOOTH_TAU_SEC);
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
  const safeFreq = Number.isFinite(profile.filterFreq)
    ? Math.max(120, Math.min(nyquistSafeMax, profile.filterFreq))
    : (prev?.filterFreq ?? Math.min(2000, nyquistSafeMax));

  if (
    prev &&
    !prev.isDry &&
    Math.abs(prev.delayTime - safeDelay) < REVERB_EPSILON &&
    Math.abs(prev.gain - safeGain) < REVERB_EPSILON &&
    Math.abs(prev.feedback - safeFeedback) < REVERB_EPSILON &&
    Math.abs(prev.filterFreq - safeFreq) < 1.0
  ) {
    return;
  }

  const delayChanged = !prev || Math.abs(prev.delayTime - safeDelay) >= REVERB_EPSILON;
  const gainChanged = !prev || prev.isDry || Math.abs(prev.gain - safeGain) >= REVERB_EPSILON;
  const feedbackChanged = !prev || prev.isDry || Math.abs(prev.feedback - safeFeedback) >= REVERB_EPSILON;
  const freqChanged = !prev || Math.abs(prev.filterFreq - safeFreq) >= 1.0;

  lastAppliedReverbByCtx.set(ctx, {
    isDry: false,
    delayTime: safeDelay,
    gain: safeGain,
    feedback: safeFeedback,
    filterFreq: safeFreq,
  });

  if (delayChanged) {
    reverbDelay.delayTime.setTargetAtTime(safeDelay, now, REVERB_SMOOTH_TAU_SEC);
  }
  if (gainChanged) {
    reverbGain.gain.setTargetAtTime(safeGain, now, REVERB_SMOOTH_TAU_SEC);
  }
  if (feedbackChanged) {
    reverbFeedback.gain.setTargetAtTime(safeFeedback, now, REVERB_SMOOTH_TAU_SEC);
  }
  if (freqChanged) {
    reverbFilter.frequency.setTargetAtTime(safeFreq, now, REVERB_SMOOTH_TAU_SEC);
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
