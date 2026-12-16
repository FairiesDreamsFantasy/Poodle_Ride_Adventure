import { SoundContext } from '../../../SoundContext';
import {
  setBitMode as setCategorizedBitMode,
  setSynthMode as setCategorizedSynthMode,
  setReverbProfile as setCategorizedReverbProfile,
  setMuted as setCategorizedMuted,
  setVolume as setCategorizedVolume,
  speak as categorizedSpeak,
  setTTSEngine as setCategorizedTTSEngine,
  stopSpeech as categorizedStopSpeech,
  playSynthVoice as playCategorizedSynthVoice,
  playStartSound as playCategorizedStartSound,
  playSqueak as playCategorizedSqueak,
} from '@/src/System/Sound/SFX/Category/UI_System';
import { playSubwayPass as playCategorizedSubwayPass } from '@/src/System/Sound/SFX/Category/Vehicles';
import { CaribbeanRegistry } from '../../../BGM/Caribbean';

export const S_Sounds = {
  setBitMode(contextState: any, mode: any) {
    return setCategorizedBitMode(contextState, mode);
  },

  setSynthMode(contextState: any, mode: any) {
    return setCategorizedSynthMode(contextState, mode);
  },

  setReverbProfile(contextState: any, profile: any) {
    return setCategorizedReverbProfile(contextState, profile);
  },

  setMuted(contextState: any, muted: boolean) {
    return setCategorizedMuted(contextState, muted);
  },

  setVolume(contextState: any, volume: number) {
    return setCategorizedVolume(contextState, volume);
  },

  async speak(contextState: any, text: string, language: any = 'EN_En-RP') {
    return categorizedSpeak(contextState, text, language);
  },

  setTTSEngine(contextState: any, type: 'native' | 'gemini') {
    return setCategorizedTTSEngine(contextState, type);
  },

  stopSpeech(contextState: any) {
    return categorizedStopSpeech(contextState);
  },

  startSocaMusic(contextState: any) {
    return CaribbeanRegistry.Soca.startSocaMusic(contextState);
  },

  stopSocaMusic(contextState: any) {
    return CaribbeanRegistry.Soca.stopSocaMusic(contextState);
  },

  async playSubwayPass(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedSubwayPass(context, x, y, z);
  },

  playSynthVoice(contextState: any, id: number, freq: number, duration: number, volume: number) {
    return playCategorizedSynthVoice(contextState, id, freq, duration, volume);
  },

  async playStartSound(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedStartSound(context, x, y, z);
  },

  async playSqueak(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    return playCategorizedSqueak(context, x, y, z);
  },
};
