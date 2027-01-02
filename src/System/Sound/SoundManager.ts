/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Rabbit Rider: Zion Garden - Sound Manager
 * Located in src/Sound/SoundManager.ts
 */

import { TTSLanguage, BitMode, SynthMode } from '../../types';
import { TTSManager } from './TTS/General/TTSManager';
import { ClassicSynth, AdvancedSynth, ISynth } from "./Synths";
import { VoiceManager } from "./Synth_Voices/VoiceManager";
import {
  SurfaceProfilesAI,
  LayeredSurfaceAI,
  MovementAcousticsAI,
  ReverbProfileAI,
  SurfaceLandingAcousticsAI,
  LandingKinematicsMetadata,
} from '@/src/System/AI/In-Game/Category/Sound';
import { specialEffectsEngine, BitDepthMode } from './SFX/Special_Effects/General';
import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import {
  CANONICAL_PANNER_CONFIG,
  SPATIAL_LISTENER_CENTER,
  sanitizePanCoordinates,
  calculateWorldToListenerPan,
} from './Panner/General';

import * as VehiclesSFX from './SFX/Category/Vehicles';
import * as ObjectsItemsSFX from './SFX/Category/Objects_Items';
import * as AmbienceSFX from './SFX/Category/Ambience';
import * as UISystemSFX from './SFX/Category/UI_System';

import * as PoodleSFX from './SFX/Category/Animal/Dog/Poodle';
import * as OlgaSynth from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/Sounds';
import * as BulldogSFX from './SFX/Category/Animal/Dog/Bulldog';
import * as OpossumSFX from './SFX/Category/Animal/Opossum';
import * as RabbitSFX from './SFX/Category/Animal/Rabbit';
import * as GoatSFX from './SFX/Category/Animal/Goat';

import * as DoorsSFX from './SFX/Category/Building_Blocks/Doors';
import * as ObstaclesSFX from './SFX/Category/Building_Blocks/Obstacles';
import * as RampsSFX from './SFX/Category/Building_Blocks/Ramps';
import * as ElevatorsSFX from './SFX/Category/Building_Blocks/Elevators';
import * as ArchwaysSFX from './SFX/Category/Building_Blocks/Archways';

import { AmbienceRegistry } from './BGM/Ambience';
import { InstrumentSampleRegistry } from './BGM/Instrument_Sample';
import { CaribbeanRegistry } from './BGM/Caribbean';
import { soundCard } from '../Hardware_Virtualization/Sound_Card';
import { hdmiCard } from '../Hardware_Virtualization/HDMI_Card';
import { warmAllCanonicalKernels } from '../Polyglot/CanonicalKernelHub';
import { isOfflineDistroMode } from '../Utilities/offlineDistro';

export class SoundManager {
  private ctx!: AudioContext;
  private masterGain!: GainNode;
  private masterLimiter: DynamicsCompressorNode | null = null;
  private musicGain!: GainNode;
  private sfxGain!: GainNode;
  private ttsGain!: GainNode;
  private reverbGain!: GainNode;
  private reverbDelay!: DelayNode;
  private reverbFilter!: BiquadFilterNode;
  private reverbFeedback!: GainNode;
  private reverbDiffusionDelay: DelayNode | null = null;
  private reverbDiffusionFilter: BiquadFilterNode | null = null;
  private reverbDiffusionFeedback: GainNode | null = null;
  private reverbDiffusionGain: GainNode | null = null;
  private listener!: AudioListener;
  private musicInterval: any = null;
  private currentBitMode: BitMode = '64-bit';
  private currentSynthMode: SynthMode = 'Classic';
  private currentReverbProfile: any = null;
  private currentArea: string = 'Foyer';
  private listenerX: number = 0;
  private listenerY: number = 0;
  private listenerRotationDeg: number = 180;
  private ttsManager!: TTSManager;
  private lastScheduledTime: number = 0;

  private classicSynth!: ClassicSynth;
  private advancedSynth!: AdvancedSynth;
  private voiceManager!: VoiceManager;

  constructor() {
    // Bind all public methods to 'this' to prevent context loss in callbacks
    this.init = this.init.bind(this);
    this.unlock = this.unlock.bind(this);
    this.createPanner = this.createPanner.bind(this);
    this.connectSFX = this.connectSFX.bind(this);
    this.setBitMode = this.setBitMode.bind(this);
    this.setSynthMode = this.setSynthMode.bind(this);
    this.playWithSynth = this.playWithSynth.bind(this);
    this.setReverbProfile = this.setReverbProfile.bind(this);
    this.syncAreaReverb = this.syncAreaReverb.bind(this);
    this.setListenerPose = this.setListenerPose.bind(this);
    this.resolveWorldPan = this.resolveWorldPan.bind(this);
    this.setMuted = this.setMuted.bind(this);
    this.setVolume = this.setVolume.bind(this);
    this.playPoodleBark = this.playPoodleBark.bind(this);
    this.playOlgaOrdinaryBark = this.playOlgaOrdinaryBark.bind(this);
    this.playOlgaOrdinaryJump = this.playOlgaOrdinaryJump.bind(this);
    this.playOlgaOrdinaryRunningJump = this.playOlgaOrdinaryRunningJump.bind(this);
    this.playOlgaOrdinaryLandingThump = this.playOlgaOrdinaryLandingThump.bind(this);
    this.playPoodleThump = this.playPoodleThump.bind(this);
    this.playPoodleGallop = this.playPoodleGallop.bind(this);
    this.playPoodleWalk = this.playPoodleWalk.bind(this);
    this.playPoodleSlowWalk = this.playPoodleSlowWalk.bind(this);
    this.playPoodleVerySlowWalk = this.playPoodleVerySlowWalk.bind(this);
    this.playPoodleCanter = this.playPoodleCanter.bind(this);
    this.playPoodleTrot = this.playPoodleTrot.bind(this);
    this.playPoodleScoot = this.playPoodleScoot.bind(this);
    this.playOpossumVocal = this.playOpossumVocal.bind(this);
    this.playOpossumHunt = this.playOpossumHunt.bind(this);
    this.playOpossumSound = this.playOpossumSound.bind(this);
    this.playOpossumMoveSound = this.playOpossumMoveSound.bind(this);
    this.playOpossumHiss = this.playOpossumHiss.bind(this);
    this.playOpossumJumpSound = this.playOpossumJumpSound.bind(this);
    this.playOpossumPetSound = this.playOpossumPetSound.bind(this);
    this.playAmbientChimes = this.playAmbientChimes.bind(this);
    this.playAmbientFarm = this.playAmbientFarm.bind(this);
    this.playAmbientStreet = this.playAmbientStreet.bind(this);
    this.playAmbientGarden = this.playAmbientGarden.bind(this);
    this.playArchwayReverb = this.playArchwayReverb.bind(this);
    this.playPianoMusic = this.playPianoMusic.bind(this);
    this.playBulldogBark = this.playBulldogBark.bind(this);
    this.playYellowPoodleBark = this.playYellowPoodleBark.bind(this);
    this.playSubwayPass = this.playSubwayPass.bind(this);
    this.playWindInBushes = this.playWindInBushes.bind(this);
    this.speak = this.speak.bind(this);
    this.stopSpeech = this.stopSpeech.bind(this);
    this.toggleMute = this.toggleMute.bind(this);
    this.playCollisionSound = this.playCollisionSound.bind(this);
    this.playWallHit = this.playWallHit.bind(this);
    this.playElevatorButtonIntersection = this.playElevatorButtonIntersection.bind(this);
    this.playElevatorFloorBeep = this.playElevatorFloorBeep.bind(this);
    this.playElevatorMovement = this.playElevatorMovement.bind(this);
    this.playRotationTick = this.playRotationTick.bind(this);
    this.playSqueak = this.playSqueak.bind(this);
    this.playPageTurn = this.playPageTurn.bind(this);
    this.playDoorShut = this.playDoorShut.bind(this);
    this.playSimulatedGardenSlidingDoorSound = this.playSimulatedGardenSlidingDoorSound.bind(this);
    this.playSimulatedGardenSlidingDoorCloseSound = this.playSimulatedGardenSlidingDoorCloseSound.bind(this);
    this.playBlueDoorOpenSound = this.playBlueDoorOpenSound.bind(this);
    this.playBlueDoorCloseSound = this.playBlueDoorCloseSound.bind(this);
    this.playRuggedWestArcadeDoorOpenSound = this.playRuggedWestArcadeDoorOpenSound.bind(this);
    this.playRuggedWestArcadeDoorCloseSound = this.playRuggedWestArcadeDoorCloseSound.bind(this);
    this.playRuggedEastArcadeDoorOpenSound = this.playRuggedEastArcadeDoorOpenSound.bind(this);
    this.playRuggedEastArcadeDoorCloseSound = this.playRuggedEastArcadeDoorCloseSound.bind(this);
    this.playDymondElegantBark = this.playDymondElegantBark.bind(this);
  }

  private isUnlockedForWebKit: boolean = false;

  private isIOSWebKit(): boolean {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  /**
   * Safely unlocks/resumes WebKit AudioContext inside a user gesture (tap/click/keydown)
   * without throwing or stalling on iPadOS / iOS Safari, Chrome (CriOS), and Firefox (FxiOS).
   */
  unlock() {
    this.init();
    if (!this.ctx) return;

    const state = this.ctx.state as string;
    if (state === 'suspended' || state === 'interrupted') {
      try {
        const resumeResult = this.ctx.resume();
        if (resumeResult && typeof resumeResult.catch === 'function') {
          resumeResult.catch((e) => console.warn('AudioContext resume deferred:', e));
        }
      } catch (e) {
        console.warn('AudioContext resume failed:', e);
      }
    }

    if (!this.isUnlockedForWebKit && this.isIOSWebKit()) {
      try {
        const silentBuf = this.ctx.createBuffer(1, 1, this.ctx.sampleRate || 44100);
        const silentSrc = this.ctx.createBufferSource();
        silentSrc.buffer = silentBuf;
        silentSrc.connect(this.masterGain || this.ctx.destination);
        silentSrc.onended = () => {
          try {
            silentSrc.disconnect();
          } catch {
            // Already disconnected
          }
        };
        silentSrc.start(0);
        this.isUnlockedForWebKit = true;
      } catch {
        // Ignore if context is not yet ready
      }
    }
  }

  init() {
    if (!this.ctx) {
      const AudioCtxCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxCtor) return;
      const offlineDistro = isOfflineDistroMode();
      if (offlineDistro && !this.isIOSWebKit()) {
        // Offline desktop builds align directly to native 48 kHz PipeWire/ALSA/CoreAudio hardware clocks
        try {
          this.ctx = new AudioCtxCtor({ latencyHint: 'interactive', sampleRate: 48000 });
        } catch {
          try {
            this.ctx = new AudioCtxCtor({ latencyHint: 'interactive' });
          } catch {
            this.ctx = new AudioCtxCtor();
          }
        }
      } else {
        try {
          this.ctx = new AudioCtxCtor({ latencyHint: 'interactive' });
        } catch {
          this.ctx = new AudioCtxCtor();
        }
      }
      this.masterGain = this.ctx.createGain();
      
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ttsGain = this.ctx.createGain();
      this.reverbGain = this.ctx.createGain();
      this.reverbDelay = this.ctx.createDelay(2.0); // Max delay 2s
      this.reverbFilter = this.ctx.createBiquadFilter();
      this.reverbFeedback = this.ctx.createGain();
      
      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.ttsGain.connect(this.masterGain);
      
      // Reverb Chain: SFX -> Reverb Delay -> Reverb Filter -> Reverb Gain -> Master
      // Feedback loop: Filter -> Feedback Gain -> Delay (strictly BIBO-stable < 0.8)
      const nyquistCap = (this.ctx.sampleRate || 44100) * 0.45;
      this.reverbDelay.delayTime.value = 0.1; 
      this.reverbFilter.type = 'lowpass';
      this.reverbFilter.frequency.value = Math.min(2000, nyquistCap);
      this.reverbFeedback.gain.value = 0.2;
      this.reverbGain.gain.value = 0.33; // Amplified 10% for ambient depth

      this.reverbDelay.connect(this.reverbFilter);
      this.reverbFilter.connect(this.reverbGain);
      this.reverbGain.connect(this.masterGain);
      
      // Feedback loop
      this.reverbFilter.connect(this.reverbFeedback);
      this.reverbFeedback.connect(this.reverbDelay);

      // Offline Desktop Acoustic Calibration: prime-ratio secondary early-reflection diffusion tap
      // (strictly BIBO-stable <= 0.14 feedback, preserves all native character echo delays untouched)
      if (offlineDistro && !this.isIOSWebKit()) {
        try {
          this.reverbDiffusionDelay = this.ctx.createDelay(2.0);
          this.reverbDiffusionFilter = this.ctx.createBiquadFilter();
          this.reverbDiffusionFeedback = this.ctx.createGain();
          this.reverbDiffusionGain = this.ctx.createGain();

          this.reverbDiffusionDelay.delayTime.value = 0.137;
          this.reverbDiffusionFilter.type = 'lowpass';
          this.reverbDiffusionFilter.frequency.value = Math.min(2800, nyquistCap);
          this.reverbDiffusionFeedback.gain.value = 0.14;
          this.reverbDiffusionGain.gain.value = 0.13;

          this.reverbDelay.connect(this.reverbDiffusionDelay);
          this.reverbDiffusionDelay.connect(this.reverbDiffusionFilter);
          this.reverbDiffusionFilter.connect(this.reverbDiffusionFeedback);
          this.reverbDiffusionFeedback.connect(this.reverbDiffusionDelay);
          this.reverbDiffusionFilter.connect(this.reverbDiffusionGain);
          this.reverbDiffusionGain.connect(this.masterGain);
        } catch {
          this.reverbDiffusionDelay = null;
        }
      }

      // Scientific Transparent Master Headroom Limiter:
      // Unity gain for all normal signals (preserves every character's exact calibrated amplitudes),
      // preventing harsh > 0 dBFS digital clipping during dense multi-voice procedural synthesis.
      if (typeof this.ctx.createDynamicsCompressor === 'function') {
        try {
          const limiter = this.ctx.createDynamicsCompressor();
          const now = Number.isFinite(this.ctx.currentTime) ? this.ctx.currentTime : 0;
          limiter.threshold.setValueAtTime(-1.5, now);
          limiter.knee.setValueAtTime(6.0, now);
          limiter.ratio.setValueAtTime(12.0, now);
          limiter.attack.setValueAtTime(0.002, now);
          limiter.release.setValueAtTime(0.08, now);
          this.masterLimiter = limiter;
          this.masterGain.connect(limiter);
          limiter.connect(this.ctx.destination);
        } catch {
          this.masterLimiter = null;
          this.masterGain.connect(this.ctx.destination);
        }
      } else {
        this.masterGain.connect(this.ctx.destination);
      }

      // Spatial Audio: Listener (guarded for strict WebKit/iPadOS AudioParam compliance)
      this.listener = this.ctx.listener;
      try {
        const now = Number.isFinite(this.ctx.currentTime) ? this.ctx.currentTime : 0;
        if (this.listener.positionX && typeof this.listener.positionX.setValueAtTime === 'function') {
          this.listener.positionX.setValueAtTime(0, now);
          this.listener.positionY.setValueAtTime(0, now);
          this.listener.positionZ.setValueAtTime(0, now);
          this.listener.forwardX.setValueAtTime(0, now);
          this.listener.forwardY.setValueAtTime(0, now);
          this.listener.forwardZ.setValueAtTime(-1, now);
          this.listener.upX.setValueAtTime(0, now);
          this.listener.upY.setValueAtTime(1, now);
          this.listener.upZ.setValueAtTime(0, now);
        } else if (typeof this.listener.setPosition === 'function') {
          this.listener.setPosition(0, 0, 0);
          this.listener.setOrientation(0, 0, -1, 0, 1, 0);
        }
      } catch {
        // Fallback for older iPadOS WebKit AudioListener implementations
      }

      // Set initial volumes (BGM -25%, SFX +12.5%, Ambience +10%)
      this.musicGain.gain.value = 0.375; 
      this.sfxGain.gain.value = 1.06875; 
      this.ttsGain.gain.value = 0.75; 

      this.ttsManager = new TTSManager(this.ctx, this.ttsGain);
      this.ttsManager.setEngine('native');

      // Initialize Synths (VoiceManager allocates PCM/noise AudioBuffers lazily to avoid iPadOS cold-start RAM spikes)
      const pannerFactory = (x: number, y: number, z: number) => this.createPanner(x, y, z);
      const sfxConnector = (node: AudioNode, hasReverb: boolean) => this.connectSFX(node, hasReverb);
      
      this.classicSynth = new ClassicSynth(pannerFactory, sfxConnector);
      this.advancedSynth = new AdvancedSynth(pannerFactory, sfxConnector);
      this.voiceManager = new VoiceManager(this.ctx, this.sfxGain);

      // Synchronize the reverb bus immediately to the active area's scientific acoustic profile
      this.syncAreaReverb(this.currentArea, 0, 0);

      // Synchronize virtualized Sound Card & warm canonical WASM kernels
      soundCard.syncAudioContext(this.ctx);
      void warmAllCanonicalKernels();
    }

    const state = this.ctx.state as string;
    if (state === 'suspended' || state === 'interrupted') {
      try {
        const resumeResult = this.ctx.resume();
        if (resumeResult && typeof resumeResult.catch === 'function') {
          resumeResult.catch((e) => console.error('Failed to resume AudioContext:', e));
        }
      } catch (e) {
        console.error('Failed to resume AudioContext:', e);
      }
    }
  }

  /**
   * Updates the active world-space listener pose used to project world-space emitters
   * (e.g., wall impacts, distant objects) into listener-relative left/right stereo coordinates.
   * Web Audio's AudioListener remains anchored at (0,0,0) facing (0,0,-1) so mounted sources
   * and relative ambient emitters stay mathematically consistent.
   */
  setListenerPose(x: number, y: number, rotationDeg: number) {
    if (Number.isFinite(x)) this.listenerX = x;
    if (Number.isFinite(y)) this.listenerY = y;
    if (Number.isFinite(rotationDeg)) this.listenerRotationDeg = rotationDeg;
  }

  /**
   * Projects a 2D game-world position into listener-relative stereo pan coordinates.
   */
  resolveWorldPan(worldX: number, worldY: number, worldZ: number = 0): { panX: number; panY: number; panZ: number; distance: number } {
    return calculateWorldToListenerPan(
      worldX,
      worldY,
      worldZ,
      this.listenerX,
      this.listenerY,
      this.listenerRotationDeg
    );
  }

  private createPanner(x: number, y: number, z: number): PannerNode {
    const panner = this.ctx.createPanner();
    if (isOfflineDistroMode() && !this.isIOSWebKit()) {
      try {
        panner.panningModel = 'HRTF';
      } catch {
        panner.panningModel = CANONICAL_PANNER_CONFIG.panningModel;
      }
    } else {
      panner.panningModel = CANONICAL_PANNER_CONFIG.panningModel;
    }
    panner.distanceModel = CANONICAL_PANNER_CONFIG.distanceModel;
    panner.refDistance = CANONICAL_PANNER_CONFIG.refDistance;
    panner.maxDistance = CANONICAL_PANNER_CONFIG.maxDistance;
    panner.rolloffFactor = CANONICAL_PANNER_CONFIG.rolloffFactor;
    panner.coneInnerAngle = CANONICAL_PANNER_CONFIG.coneInnerAngle;
    panner.coneOuterAngle = CANONICAL_PANNER_CONFIG.coneOuterAngle;
    panner.coneOuterGain = CANONICAL_PANNER_CONFIG.coneOuterGain;

    const { panX, panY, panZ } = sanitizePanCoordinates(x, y, z);

    try {
      const now = Number.isFinite(this.ctx.currentTime) ? this.ctx.currentTime : 0;
      if (panner.positionX && typeof panner.positionX.setValueAtTime === 'function') {
        panner.positionX.setValueAtTime(panX, now);
        panner.positionY.setValueAtTime(panY, now);
        panner.positionZ.setValueAtTime(panZ, now);
      } else if (typeof panner.setPosition === 'function') {
        panner.setPosition(panX, panY, panZ);
      }
    } catch (err) {
      console.warn('PannerNode position update deferred:', err);
    }
    return panner;
  }

  private connectSFX(node: AudioNode, hasReverb: boolean = false) {
    node.connect(this.sfxGain);
    if (hasReverb) {
      node.connect(this.reverbDelay);
    }
  }

  setBitMode(mode: BitMode) {
    UISystemSFX.setBitMode(this, mode);
  }

  setSynthMode(mode: SynthMode) {
    UISystemSFX.setSynthMode(this as any, mode);
  }

  setReverbProfile(profile: any | null) {
    UISystemSFX.setReverbProfile(this as any, profile);
    if (
      this.ctx &&
      this.reverbDiffusionDelay &&
      this.reverbDiffusionGain &&
      this.reverbDiffusionFeedback
    ) {
      const now = Number.isFinite(this.ctx.currentTime) ? this.ctx.currentTime : 0;
      const tau = 0.03;
      if (!profile || !Number.isFinite(profile.gain) || profile.gain <= 0) {
        this.reverbDiffusionGain.gain.setTargetAtTime(0, now, tau);
        this.reverbDiffusionFeedback.gain.setTargetAtTime(0, now, tau);
      } else {
        const baseDelay = Number.isFinite(profile.delayTime) ? profile.delayTime : 0.1;
        const baseFeedback = Number.isFinite(profile.feedback) ? profile.feedback : 0.2;
        const diffDelay = Math.max(0.02, Math.min(1.9, baseDelay * 1.37));
        const diffGain = Math.max(0, Math.min(0.22, profile.gain * 0.36));
        const diffFeedback = Math.max(0, Math.min(0.18, baseFeedback * 0.55));
        this.reverbDiffusionDelay.delayTime.setTargetAtTime(diffDelay, now, tau);
        this.reverbDiffusionGain.gain.setTargetAtTime(diffGain, now, tau);
        this.reverbDiffusionFeedback.gain.setTargetAtTime(diffFeedback, now, tau);
      }
    }
  }

  /**
   * Synchronizes the global environmental reverb bus to the active area's scientific
   * Eyring-Norris-Knudsen acoustic profile (or cleanly dries it on porches/meditation halls).
   */
  syncAreaReverb(area: string, x: number = 0, y: number = 0) {
    this.currentArea = area || 'Foyer';
    if (!this.ctx) return;
    const spec = ReverbProfileAI.resolveAreaSpec(this.currentArea, x, y);
    const hasReverb = Boolean(spec.reverbProfile && spec.reverbProfile.gain > 0);
    this.setReverbProfile(hasReverb ? spec.reverbProfile : null);
  }

  private ensureAreaReverb(area?: string, x: number = 0, y: number = 0) {
    const targetArea = area || this.currentArea || 'Foyer';
    const spec = ReverbProfileAI.resolveAreaSpec(targetArea, x, y);
    const hasReverb = Boolean(spec.reverbProfile && spec.reverbProfile.gain > 0);
    this.setReverbProfile(hasReverb ? spec.reverbProfile : null);
  }

  setMuted(muted: boolean) {
    UISystemSFX.setMuted(this as any, muted);
  }

  setVolume(volume: number) {
    const calibratedVolume = soundCard.processAudioStream(volume, 1.0);
    hdmiCard.transmitSignal('Audio');
    UISystemSFX.setVolume(this as any, calibratedVolume);
  }

  private duckMusic(duration: number) {
    UISystemSFX.duckMusic(this as any, duration);
  }

  // SFX from src/System/Sound/SFX/Category/Building_Blocks/Doors
  async playDoorShut(x: number = 0, y: number = 0, z: number = 0) {
    await DoorsSFX.playDoorShut(this as any, x, y, z);
  }

  async playSimulatedGardenSlidingDoorSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playSimulatedGardenSlidingDoorOpen(this as any, x, y, z);
  }

  async playSimulatedGardenSlidingDoorCloseSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playSimulatedGardenSlidingDoorClose(this as any, x, y, z);
  }

  async playBlueDoorOpenSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playBlueDoorOpen(this as any, x, y, z);
  }

  async playBlueDoorCloseSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playBlueDoorClose(this as any, x, y, z);
  }

  async playRuggedWestArcadeDoorOpenSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playRedEmeraldSlidingDoorOpen(this as any, x, y, z);
  }

  async playRuggedWestArcadeDoorCloseSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playRedEmeraldSlidingDoorClose(this as any, x, y, z);
  }

  async playRuggedEastArcadeDoorOpenSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playRedEmeraldSlidingDoorOpen(this as any, x, y, z);
  }

  async playRuggedEastArcadeDoorCloseSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playRedEmeraldSlidingDoorClose(this as any, x, y, z);
  }

  async playRainbowGlassSlidingDoorOpenSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playRainbowGlassSlidingDoorOpen(this as any, x, y, z);
  }

  async playRainbowGlassSlidingDoorCloseSound(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await DoorsSFX.playRainbowGlassSlidingDoorClose(this as any, x, y, z);
  }

  async playDymondElegantBark() {
    this.init();
    await PoodleSFX.playDymondElegantBark(this as any);
  }

  async playOpossumVocal(x: number = 0, y: number = 0, z: number = 0) {
    await OpossumSFX.playOpossumVocal(this as any, x, y, z);
  }

  playRabbitGrunt() {
    RabbitSFX.playRabbitGrunt(this as any);
  }

  async playRabbitJumpSound(x: number = 0, y: number = 0, z: number = 0) {
    await RabbitSFX.playRabbitJumpSound(this as any, x, y, z);
  }

  async playThump(time: number, x: number, y: number, z: number) {
    await RabbitSFX.playThump(this as any, time, x, y, z);
  }

  async playOpossumHiss(x: number = 0, y: number = 0, z: number = 0) {
    await OpossumSFX.playOpossumHiss(this as any, x, y, z);
  }

  public playWithSynth(method: keyof ISynth, ...args: any[]) {
    this.init();
    const [
      area = this.currentArea,
      x = 0,
      y = 0,
      _z = 0,
      animal = '',
      landingKinematics,
    ] = args;

    if (!animal) {
      console.warn(`[Zero-Fallback Alert] playWithSynth(${String(method)}) invoked without explicit animal identifier.`);
      return;
    }

    const coordX = typeof x === 'number' && Number.isFinite(x) ? x : 0;
    const coordY = typeof y === 'number' && Number.isFinite(y) ? y : 0;
    const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;

    // Resolve authentic dynamic surface & coordinate-based rug/subfloor layers in O(1)
    const surfaceDecision = SurfaceProfilesAI.resolveAt(area, coordX, coordY);
    const surfaceType: SynthSurfaceType = surfaceDecision.synthSurfaceType;

    // Resolve area reverberation via geometry-driven Eyring-Norris-Knudsen physics
    const reverbSpec = ReverbProfileAI.resolveAreaSpec(area, coordX, coordY);
    const reverbProfile = reverbSpec.reverbProfile;
    const hasReverb = Boolean(reverbProfile && reverbProfile.gain > 0);
    this.setReverbProfile(hasReverb ? reverbProfile : null);

    // SCIENTIFIC MANDATE: Olga-Olivia is Babylonian / uncrafted and MUST NEVER enter
    // ClassicSynth, AdvancedSynth, or any crafted/classic poodle gait/jump audio pipeline.
    if (animal === 'Olga-Olivia') {
      OlgaSynth.dispatchOlgaOrdinarySoundMethod(
        String(method),
        this.ctx,
        this.sfxGain,
        () => this.createPanner(centerX, centerY, centerZ),
        surfaceType,
        hasReverb,
        this.reverbDelay || null,
        centerX,
        centerY,
        centerZ
      );
      return;
    }

    // Crafted poodle synths & Babylonian voices remain 100% intact
    if (this.currentSynthMode === 'Classic' || this.currentSynthMode === 'Mix') {
      const classicFn = (this.classicSynth as any)?.[method];
      if (typeof classicFn === 'function') {
        classicFn.call(this.classicSynth, this.ctx, this.sfxGain, surfaceType, hasReverb, area, animal);
      }
    }
    if (this.currentSynthMode === 'Advanced' || this.currentSynthMode === 'Advanced Yamaha' || this.currentSynthMode === 'ADVANCED' || this.currentSynthMode === 'Mix') {
      const advancedFn = (this.advancedSynth as any)?.[method];
      if (typeof advancedFn === 'function') {
        advancedFn.call(this.advancedSynth, this.ctx, this.sfxGain, surfaceType, hasReverb, area, animal);
      }
    }

    // Add subtle 64-bit additive surface physics layer ONLY for non-Babylonian movement/landing
    // so crafted jump, running-jump, Advanced Yamaha synth, barks, and Babylonian voices stay intact.
    const movementDecision = MovementAcousticsAI.evaluateStep(String(method), String(animal));
    if (movementDecision.allowLayeredSurfaceFX && this.ctx && this.sfxGain) {
      const bitStr = String(this.currentBitMode);
      const bitDepth: BitDepthMode =
        bitStr === '8-bit'
          ? 8
          : bitStr === '16-bit'
          ? 16
          : bitStr === '32-bit'
          ? 32
          : 64;

      if (method === 'playPoodleThump') {
        const landingPlan = SurfaceLandingAcousticsAI.computeLandingPlan({
          animal: String(animal),
          surface: surfaceDecision.surfaceContext,
          reverbSpec,
          kinematics:
            landingKinematics && typeof landingKinematics === 'object'
              ? (landingKinematics as LandingKinematicsMetadata)
              : undefined,
        });
        if (landingPlan) {
          specialEffectsEngine.playSurfaceAwareLanding(this.ctx, this.sfxGain, {
            plan: landingPlan,
            bitDepth,
            reverbTarget: hasReverb ? this.reverbDelay || null : null,
          });
        }
      } else {
        const layeredParams = LayeredSurfaceAI.computeLayerParameters(
          surfaceDecision.surfaceContext,
          movementDecision.gaitIntensity
        );

        specialEffectsEngine.playLayeredSurfaceInteraction(this.ctx, this.sfxGain, {
          topSurface: layeredParams.topSurfaceId,
          substrateSurface: layeredParams.substrateSurfaceId,
          substrateCoupling: layeredParams.substrateCoupling,
          substrateResonanceFreq: layeredParams.substrateResonanceFreq,
          bitDepth,
          fiberTextureGain: layeredParams.fiberTextureGain,
          substrateThudGain: layeredParams.substrateThudGain,
        });
      }
    }
  }

  public playSynthVoice(id: number, freq: number, duration: number, volume: number) {
    UISystemSFX.playSynthVoice(this as any, id, freq, duration, volume);
  }

  playPoodleGallop(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0, animal: string = '') {
    this.init();
    PoodleSFX.playPoodleGallop(this as any, area, x, y, z, animal);
  }

  playPoodleWalk(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0, animal: string = '') {
    this.init();
    PoodleSFX.playPoodleWalk(this as any, area, x, y, z, animal);
  }

  playPoodleSlowWalk(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0, animal: string = '') {
    this.init();
    PoodleSFX.playPoodleSlowWalk(this as any, area, x, y, z, animal);
  }

  playPoodleVerySlowWalk(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0, animal: string = '') {
    this.init();
    PoodleSFX.playPoodleVerySlowWalk(this as any, area, x, y, z, animal);
  }

  playPoodleCanter(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0, animal: string = '') {
    this.init();
    PoodleSFX.playPoodleCanter(this as any, area, x, y, z, animal);
  }

  playPoodleTrot(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0, animal: string = '') {
    this.init();
    PoodleSFX.playPoodleTrot(this as any, area, x, y, z, animal);
  }

  playPoodleScoot(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0, animal: string = '') {
    this.init();
    PoodleSFX.playPoodleScoot(this as any, area, x, y, z, animal);
  }

  playRunningJumpSound(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0, animal: string = '') {
    this.init();
    PoodleSFX.playRunningJumpSound(this as any, area, x, y, z, animal);
  }

  playPoodleThump(
    area: string = this.currentArea,
    x: number = 0,
    y: number = 0,
    z: number = 0,
    animal: string = '',
    landingKinematics?: LandingKinematicsMetadata
  ) {
    this.init();
    PoodleSFX.playPoodleThump(this as any, area, x, y, z, animal, landingKinematics);
  }

  /**
   * Dedicated ordinary real-world sound methods for Olga-Olivia Jospehs.
   * Completely isolated from crafted and classic poodle sound pipelines.
   * World coordinates (x, y) drive surface/reverb lookups while stereo panning stays centered L+R.
   */
  async playOlgaOrdinaryBark(x: number = 0, y: number = 0, _z: number = 0, area: string = this.currentArea, volumeMultiplier: number = 1.0) {
    this.init();
    const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
    const reverbProfile = ReverbProfileAI.resolveAreaReverbProfile(area, x, y);
    const hasReverb = Boolean(reverbProfile && reverbProfile.gain > 0);
    this.setReverbProfile(hasReverb ? reverbProfile : null);
    OlgaSynth.playOlgaOrdinaryBark(
      this.ctx,
      this.sfxGain,
      () => this.createPanner(centerX, centerY, centerZ),
      { x: centerX, y: centerY, z: centerZ, volumeMultiplier, hasReverb, reverbDelay: this.reverbDelay || null }
    );
  }

  async playOlgaOrdinaryJump(area: string = this.currentArea, x: number = 0, y: number = 0, _z: number = 0) {
    this.init();
    const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
    const surfaceDecision = SurfaceProfilesAI.resolveAt(area, x, y);
    const reverbProfile = ReverbProfileAI.resolveAreaReverbProfile(area, x, y);
    const hasReverb = Boolean(reverbProfile && reverbProfile.gain > 0);
    this.setReverbProfile(hasReverb ? reverbProfile : null);
    OlgaSynth.playOlgaOrdinaryJumpSound(
      this.ctx,
      this.sfxGain,
      () => this.createPanner(centerX, centerY, centerZ),
      surfaceDecision.synthSurfaceType,
      centerX,
      centerY,
      centerZ,
      hasReverb,
      this.reverbDelay || null
    );
  }

  async playOlgaOrdinaryRunningJump(area: string = this.currentArea, x: number = 0, y: number = 0, _z: number = 0) {
    this.init();
    const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
    const surfaceDecision = SurfaceProfilesAI.resolveAt(area, x, y);
    const reverbProfile = ReverbProfileAI.resolveAreaReverbProfile(area, x, y);
    const hasReverb = Boolean(reverbProfile && reverbProfile.gain > 0);
    this.setReverbProfile(hasReverb ? reverbProfile : null);
    OlgaSynth.playOlgaOrdinaryRunningJumpSound(
      this.ctx,
      this.sfxGain,
      () => this.createPanner(centerX, centerY, centerZ),
      surfaceDecision.synthSurfaceType,
      centerX,
      centerY,
      centerZ,
      hasReverb,
      this.reverbDelay || null
    );
  }

  async playOlgaOrdinaryLandingThump(area: string = this.currentArea, x: number = 0, y: number = 0, _z: number = 0) {
    this.init();
    const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
    const surfaceDecision = SurfaceProfilesAI.resolveAt(area, x, y);
    const reverbProfile = ReverbProfileAI.resolveAreaReverbProfile(area, x, y);
    const hasReverb = Boolean(reverbProfile && reverbProfile.gain > 0);
    this.setReverbProfile(hasReverb ? reverbProfile : null);
    OlgaSynth.playOlgaOrdinaryLandingThump(
      this.ctx,
      this.sfxGain,
      () => this.createPanner(centerX, centerY, centerZ),
      surfaceDecision.synthSurfaceType,
      centerX,
      centerY,
      centerZ,
      hasReverb,
      this.reverbDelay || null
    );
  }

  async playOpossumHunt(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await OpossumSFX.playOpossumHunt(this as any, x, y, z);
  }

  async playAmbientChimes(x: number = 0, y: number = 0, z: number = 0, volume: number = 0.06) {
    this.init();
    await AmbienceRegistry.WindChimes.Classic.playAmbientChimes(this as any, x, y, z, volume);
  }

  async playArchwayReverb(x: number = 0, y: number = 0, z: number = 0, volume: number = 0.4) {
    this.init();
    this.ensureAreaReverb(this.currentArea, x, y);
    await ArchwaysSFX.playArchwayReverb(this as any, x, y, z, volume);
  }

  async playRockingHorse(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    this.ensureAreaReverb(this.currentArea, x, y);
    await ObjectsItemsSFX.playRockingHorse(this as any, x, y, z);
  }

  async playRockingGoat(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    this.ensureAreaReverb(this.currentArea, x, y);
    await ObjectsItemsSFX.playRockingGoat(this as any, x, y, z);
  }

  async playPianoMusic(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    this.ensureAreaReverb(this.currentArea, x, y);
    await InstrumentSampleRegistry.Piano.Short.Generic.playPianoMusic(this as any, x, y, z);
  }

  async playBulldogBark(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    this.ensureAreaReverb(this.currentArea, x, y);
    await BulldogSFX.playBulldogBark(this as any, x, y, z);
  }

  async playYellowPoodleBark(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    this.ensureAreaReverb(this.currentArea, x, y);
    await PoodleSFX.playYellowPoodleBark(this as any, x, y, z);
  }

  async playAmbientFarm(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await AmbienceRegistry.Farm.playAmbientFarm(this as any, x, y, z);
  }

  async playAmbientStreet(x: number = 0, y: number = 0, z: number = 0, volume: number = 0.055, filterFreq: number = 400) {
    this.init();
    await AmbienceRegistry.Streets.playAmbientStreet(this as any, x, y, z, volume, filterFreq);
  }

  async playAmbientGarden(x: number = 0, y: number = 0, z: number = 0, volume: number = 0.04) {
    this.init();
    await AmbienceRegistry.Garden.playAmbientGarden(this as any, x, y, z, volume);
  }

  async playSubwayPass(x: number = 0, y: number = -0.5, z: number = 0, intensity: number = 1.0, filterFreq: number = 280) {
    this.init();
    await VehiclesSFX.playSubwayPass(this as any, x, y, z, intensity, filterFreq);
  }

  async playWindInBushes(x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    await AmbienceSFX.playWindInBushes(this as any, x, y, z);
  }

  async playGoatMunch(x: number = 0, y: number = 0, z: number = 0) {
    await GoatSFX.playGoatMunch(this as any, x, y, z);
  }

  async playGoatSound(isLong: boolean = false, area: string = 'Foyer', x: number = 0, y: number = 0, z: number = 0) {
    await GoatSFX.playGoatSound(this as any, isLong, area, x, y, z);
  }

  prewarmActiveBark(animal: string, barkType: string = '') {
    if (!animal || animal === 'Olga-Olivia') return;
    this.init();
    PoodleSFX.prewarm64BitBarkBuffer(this as any, animal, barkType);
  }

  playPoodleBark(x: number = 0, y: number = 0, z: number = 0, area: string = this.currentArea, animal: string = '', barkType: string = '') {
    this.init();
    PoodleSFX.playPoodleBark(this as any, x, y, z, area, animal, barkType);
  }

  async playMagicWand() {
    await ObjectsItemsSFX.playMagicWand(this as any);
  }

  playMultipleBarks(count: number, x: number = 0, y: number = 0, z: number = 0, area: string = this.currentArea, animal: string = '', barkType: string = '') {
    this.init();
    PoodleSFX.playMultipleBarks(this as any, count, x, y, z, area, animal, barkType);
  }

  async playAscendingBeep(step: number, x: number = 0, y: number = 0, z: number = 0) {
    await UISystemSFX.playAscendingBeep(this as any, step, x, y, z);
  }

  async playCustomBeep(freq: number, x: number = 0, y: number = 0, z: number = 0) {
    await UISystemSFX.playCustomBeep(this as any, freq, x, y, z);
  }

  async playBushHit(x: number = 0, y: number = 0, z: number = 0) {
    await ObstaclesSFX.playBushHit(this as any, x, y, z);
  }

  async playPointEarned(x: number = 0, y: number = 0, z: number = 0) {
    await ObjectsItemsSFX.playPointEarned(this as any, x, y, z);
  }

  async playStartSound(x: number = 0, y: number = 0, z: number = 0) {
    await UISystemSFX.playStartSound(this as any, x, y, z);
  }

  async playJumpSound(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0, animal: string = '') {
    this.init();
    await PoodleSFX.playJumpSound(this as any, area, x, y, z, animal);
  }

  async playForwardSound(areaOrX: string | number = this.currentArea, yOrX: number = 0, zOrY: number = 0, z: number = 0, animal: string = '') {
    this.init();
    if (typeof areaOrX === 'number') {
      await PoodleSFX.playForwardSound(this as any, this.currentArea, areaOrX, yOrX, zOrY, animal);
    } else {
      await PoodleSFX.playForwardSound(this as any, areaOrX, yOrX, zOrY, z, animal);
    }
  }

  async playRampBeep(step: number, isDescending: boolean = false, x: number = 0, y: number = 0, z: number = 0) {
    await RampsSFX.playRampBeep(this as any, step, isDescending, x, y, z);
  }

  async playPetSound(x: number = 0, y: number = 0, z: number = 0, volumeMultiplier: number = 1.0, animal: string = '') {
    await PoodleSFX.playPetSound(this as any, x, y, z, volumeMultiplier, animal);
  }

  async playRailwayRumble(x: number = 0, y: number = -0.5, z: number = 0, volume: number = 0.045, filterFreq: number = 190) {
    await VehiclesSFX.playRailwayRumble(this as any, x, y, z, volume, filterFreq);
  }

  async playCollarGraspSound(x: number = 0, y: number = 0, z: number = 0, volumeMultiplier: number = 1.0, animal: string = '') {
    await PoodleSFX.playCollarGraspSound(this as any, x, y, z, volumeMultiplier, animal);
  }

  async playDefaultGraspSound(x: number = 0, y: number = 0, z: number = 0, volumeMultiplier: number = 1.0) {
    await PoodleSFX.playDefaultGraspSound(this as any, x, y, z, volumeMultiplier);
  }

  async playRibbonGraspSound(x: number = 0, y: number = 0, z: number = 0) {
    await ObjectsItemsSFX.playRibbonGraspSound(this as any, x, y, z);
  }

  async playLeanForwardSound(x: number = 0, y: number = 0, z: number = 0, volumeMultiplier: number = 1.0, animal: string = '') {
    await PoodleSFX.playLeanForwardSound(this as any, x, y, z, volumeMultiplier, animal);
  }

  async playReturnUprightSound(x: number = 0, y: number = 0, z: number = 0, volumeMultiplier: number = 1.0, animal: string = '') {
    await PoodleSFX.playReturnUprightSound(this as any, x, y, z, volumeMultiplier, animal);
  }

  async playOpossumSound(x: number = 0, y: number = 0, z: number = 0) {
    await OpossumSFX.playOpossumSound(this as any, x, y, z);
  }

  async playInteractSound(x: number = 0, y: number = 0, z: number = 0) {
    await UISystemSFX.playInteractSound(this as any, x, y, z);
  }

  async playOpossumMoveSound(x: number = 0, y: number = 0, z: number = 0) {
    await OpossumSFX.playOpossumMoveSound(this as any, x, y, z);
  }

  async playOpossumJumpSound(x: number = 0, y: number = 0, z: number = 0) {
    await OpossumSFX.playOpossumJumpSound(this as any, x, y, z);
  }

  async playOpossumPetSound(x: number = 0, y: number = 0, z: number = 0) {
    await OpossumSFX.playOpossumPetSound(this as any, x, y, z);
  }

  async playRampAscend(x: number = 0, y: number = 0, z: number = 0) {
    await RampsSFX.playRampAscend(this as any, x, y, z);
  }

  async playRampDescend(x: number = 0, y: number = 0, z: number = 0) {
    await RampsSFX.playRampDescend(this as any, x, y, z);
  }

  async playMagicWandSound(x: number = 0, y: number = 0, z: number = 0) {
    await ObjectsItemsSFX.playMagicWandSound(this as any, x, y, z);
  }

  async playPointDing(count: number = 1, x: number = 0, y: number = 0, z: number = 0) {
    await ObjectsItemsSFX.playPointDing(this as any, count, x, y, z);
  }

  async playNoInteractionSound(x: number = 0, y: number = 0, z: number = 0) {
    await UISystemSFX.playNoInteractionSound(this as any, x, y, z);
  }

  async playRabbitMoveSound(x: number = 0, y: number = 0, z: number = 0) {
    await RabbitSFX.playRabbitMoveSound(this as any, x, y, z);
  }

  async playRabbitPurrSound(x: number = 0, y: number = 0, z: number = 0) {
    await RabbitSFX.playRabbitPurrSound(this as any, x, y, z);
  }

  async playRabbitCluckingSound(x: number = 0, y: number = 0, z: number = 0, count: number = 5) {
    await RabbitSFX.playRabbitCluckingSound(this as any, x, y, z, count);
  }

  async playCollisionSound(x: number = 0, y: number = 0, z: number = 0) {
    await ObstaclesSFX.playCollisionSound(this as any, x, y, z);
  }

  async playWallHit(area: string = this.currentArea, x: number = 0, y: number = 0, z: number = 0) {
    this.init();
    this.ensureAreaReverb(area, x, y);
    const pan = this.resolveWorldPan(x, y, z);
    await ObstaclesSFX.playWallHit(this as any, area, x, y, z, pan.panX, pan.panY, pan.panZ);
  }

  async playPassSound(x: number = 0, y: number = 0, z: number = 0) {
    await VehiclesSFX.playPassSound(this as any, x, y, z);
  }

  async playElevatorButtonIntersection(x: number = 0, y: number = 0, z: number = 0) {
    await ElevatorsSFX.playButtonIntersection(this as any, x, y, z);
  }

  async playElevatorFloorBeep(x: number = 0, y: number = 0, z: number = 0) {
    await ElevatorsSFX.playFloorBeep(this as any, x, y, z);
  }

  async playElevatorMovement(duration: number = 1.0) {
    await ElevatorsSFX.playElevatorMovement(this as any, duration);
  }

  async playRotationTick(isMajor: boolean = false) {
    await UISystemSFX.playRotationTick(this as any, isMajor);
  }

  async playSqueak(x: number = 0, y: number = 0, z: number = 0) {
    await UISystemSFX.playSqueak(this as any, x, y, z);
  }

  async playPageTurn(x: number = 0, y: number = 0, z: number = 0) {
    await ObjectsItemsSFX.playPageTurn(this as any, x, y, z);
  }

  async playProximityBeep(distance: number, x: number = 0, y: number = 0, z: number = 0) {
    await UISystemSFX.playProximityBeep(this as any, distance, x, y, z);
  }

  async speak(text: string, language: TTSLanguage = 'EN_En-RP') {
    await UISystemSFX.speak(this as any, text, language);
  }

  setTTSEngine(type: 'native' | 'gemini') {
    UISystemSFX.setTTSEngine(this as any, type);
  }

  stopSpeech() {
    UISystemSFX.stopSpeech(this as any);
  }

  toggleMute() {
    UISystemSFX.toggleMute(this as any);
  }

  // Background Music from src/Sound/Back_Music
  startAmbientGarden() {
    AmbienceRegistry.Garden.startAmbientGarden(this as any);
  }

  startReggae() {
    CaribbeanRegistry.Reggae.startReggae(this as any);
  }

  stopReggae() {
    CaribbeanRegistry.Reggae.stopReggae(this as any);
  }

  startSocaMusic() {
    CaribbeanRegistry.Soca.startSocaMusic(this as any);
  }

  stopSocaMusic() {
    CaribbeanRegistry.Soca.stopSocaMusic(this as any);
  }
}
