/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Switch_Degradation/SwitchDegradedGame.tsx
 *
 * Full-Screen Nintendo Switch Unauthorized DRM Controlled Degradation Runtime.
 * - Menu strip sits at the top where the dedicated HUD used to sit; Visual HUD is drawn inside the canvas.
 * - Bottom-Right Watermark rendered directly onto canvas (Switch DRM ONLY).
 * - Four Christian-attired replacement characters ONLY (Josh & Simone ride Olga-Olivia/Chloe up to Level 26;
 *   Joseph & Susan are locked in Rider View carriage pulled by shrunken Olga-Olivia/Chloe up to Level 13).
 * - Sound Menu excludes all elegant synthesizers (Generic Synths only; Olga-Olivia & Chloe sound systems intact).
 * - Shrunk 100 ft x 100 ft Rasta-Manor Foyer (spawn 50,50 facing North, rental-apartment flooring,
 *   shrunk Abigay/Anninne-Amelia/Dymond/Abigail playing normally, gray North steel-rumble doors -> Level 1).
 * - Path-based arenas with obstacles + always-available Game Boy / Pokemon-era centered Exploratory Arenas.
 * - Switch D-Pad + A (Jump) + B (Bark) via Gamepad API & Keyboard; NO Pause/Resume, NO Inventory,
 *   NO Cruise Control, NO Petting/Leaning/Collar Grasp.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEGRADED_REPLACEMENT_CHARACTERS,
  evaluateCopyleftCompliance,
  getDegradedCharacterSpec,
  LEVEL_1_FAIRY_SIGN_CONTENT,
  OFFICIAL_DRM_FREE_URL,
  PIRATED_SWITCH_CARTRIDGE_CONFIG,
  type DegradedGenericSynthPreset,
  type DegradedPoodleName,
  type DegradedRiderName,
} from '../General';
import { DegradedGenericSynth } from './DegradedGenericSynth';
import {
  getArenaObstaclesForLevel,
  renderDegradedPixelScene,
  type CardinalFacing,
  type DegradedZoneId,
} from './DegradedPixelRenderer';
import { SWITCH_DRM_WATERMARK_DATA_URI } from './SwitchWatermarkAsset';

const SYNTH_LABELS: Record<DegradedGenericSynthPreset, string> = {
  GENERIC_SQUARE: 'Generic Square',
  GENERIC_TRIANGLE: 'Generic Triangle',
  GENERIC_PULSE: 'Generic Pulse',
};

export const SwitchDegradedGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const synthRef = useRef<DegradedGenericSynth | null>(null);
  const watermarkImgRef = useRef<HTMLImageElement | null>(null);
  const [watermarkLoaded, setWatermarkLoaded] = useState(false);

  const [rider, setRider] = useState<DegradedRiderName>('Josh');
  const [poodle, setPoodle] = useState<DegradedPoodleName>('Olga-Olivia');
  const [synthPreset, setSynthPreset] = useState<DegradedGenericSynthPreset>('GENERIC_SQUARE');
  const [zone, setZone] = useState<DegradedZoneId>('RASTA_MANOR_FOYER');
  const [level, setLevel] = useState<number>(1);
  const [xFeet, setXFeet] = useState<number>(50);
  const [yFeet, setYFeet] = useState<number>(50);
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [facing, setFacing] = useState<CardinalFacing>('North');
  const [stepPhase, setStepPhase] = useState<number>(0);
  const [hopOffsetPx, setHopOffsetPx] = useState<number>(0);
  const [doorOpenProgress, setDoorOpenProgress] = useState<number>(0);
  const [showFairySign, setShowFairySign] = useState<boolean>(false);
  const [hasSeenLevel1Sign, setHasSeenLevel1Sign] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Rasta-Manor Foyer (100x100 ft). Spawned at 50, 50 facing North. Walk North to the gray doors for Level 1.'
  );

  const copyleftSnapshot = useMemo(() => evaluateCopyleftCompliance(), []);
  const activeWatermarkTag =
    copyleftSnapshot.drmMediaFingerprint?.watermarkFingerprintTag &&
    copyleftSnapshot.drmMediaFingerprint.watermarkFingerprintTag !== 'DRM-FREE'
      ? copyleftSnapshot.drmMediaFingerprint.watermarkFingerprintTag
      : 'WM:DRM-CART-NX-GAMECARD';
  const activeTraceId =
    copyleftSnapshot.drmMediaFingerprint?.fingerprintId &&
    copyleftSnapshot.drmMediaFingerprint.fingerprintId !== 'NONE'
      ? copyleftSnapshot.drmMediaFingerprint.fingerprintId
      : 'DRM-CART-NX-GAMECARD';

  const characterSpec = getDegradedCharacterSpec(rider);
  const maxLevel = characterSpec.maxLevel;
  const isCarriage = characterSpec.role === 'CARRIAGE_PASSENGER';

  const getSynth = useCallback(() => {
    if (!synthRef.current) {
      synthRef.current = new DegradedGenericSynth();
    }
    return synthRef.current;
  }, []);

  const speak = useCallback((text: string) => {
    setStatusMessage(text);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(u);
      } catch {
        // Ignore unavailable TTS
      }
    }
  }, []);

  // Load converted bottom-right Switch DRM watermark PNG once
  useEffect(() => {
    if (typeof Image === 'undefined') return;
    const img = new Image();
    img.onload = () => {
      watermarkImgRef.current = img;
      setWatermarkLoaded(true);
    };
    img.src = SWITCH_DRM_WATERMARK_DATA_URI;
  }, []);

  const readFairySignAloud = useCallback(() => {
    const s = LEVEL_1_FAIRY_SIGN_CONTENT;
    const fullText = [
      s.heading,
      ...s.paragraphs,
      s.whyNotClosedConsoleHeading,
      ...s.whyNotClosedConsoleBullets,
      s.oppositionHeading,
      ...s.oppositionBullets,
    ].join(' ');
    speak(fullText);
  }, [speak]);

  const enterLevel1FromFoyer = useCallback(() => {
    getSynth().playGenericSteelDoorRumble();
    setDoorOpenProgress(1);
    setTimeout(() => {
      setZone('PATH_ARENA');
      setLevel(1);
      setXFeet(6);
      setLane(1);
      setFacing('East');
      setDoorOpenProgress(0);
      if (!hasSeenLevel1Sign) {
        setShowFairySign(true);
        setHasSeenLevel1Sign(true);
      }
      speak(
        'Gray steel doors rumbled open into Level 1. A 6 foot 12 inch fairy with rainbow butterfly wings carries a large sign ahead.'
      );
    }, 350);
  }, [getSynth, hasSeenLevel1Sign, speak]);

  const triggerJump = useCallback(() => {
    getSynth().playDegradedHop(poodle);
    setHopOffsetPx(12);
    setTimeout(() => setHopOffsetPx(0), 260);
  }, [getSynth, poodle]);

  const triggerBark = useCallback(() => {
    getSynth().playPoodleBark(poodle);
    speak(`${poodle} barks.`);
  }, [getSynth, poodle, speak]);

  const handleDirectionalInput = useCallback(
    (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
      if (isGameOver || showFairySign) return;

      const obstacles = getArenaObstaclesForLevel(level);

      if (zone === 'RASTA_MANOR_FOYER') {
        const step = 10;
        let nextX = xFeet;
        let nextY = yFeet;
        if (dir === 'UP') {
          nextY = yFeet + step;
          setFacing('North');
        } else if (dir === 'DOWN') {
          nextY = yFeet - step;
          setFacing('South');
        } else if (dir === 'LEFT') {
          nextX = xFeet - step;
          setFacing('West');
        } else if (dir === 'RIGHT') {
          nextX = xFeet + step;
          setFacing('East');
        }

        // Approaching North gray sliding doors near center (x 30..70, y >= 96) enters Level 1
        if (nextY >= 96 && nextX >= 30 && nextX <= 70) {
          enterLevel1FromFoyer();
          return;
        }

        if (nextX < 4 || nextX > 96 || nextY < 4 || nextY > 96) {
          getSynth().playGenericWallBump();
          speak('Shrunk 100 by 100 foot Rasta-Manor Foyer wall reached.');
          return;
        }

        getSynth().playMoveStep(poodle, isCarriage);
        setStepPhase((p) => p + 1);
        setXFeet(nextX);
        setYFeet(nextY);
        return;
      }

      if (zone === 'EXPLORATORY_ARENA') {
        // Game Boy / Pokemon-era direct 4-way movement (centered camera!)
        const step = 4;
        let nextX = xFeet;
        let nextY = yFeet;
        if (dir === 'UP') {
          nextY = Math.min(100, yFeet + step);
          setFacing('North');
        } else if (dir === 'DOWN') {
          nextY = Math.max(0, yFeet - step);
          setFacing('South');
        } else if (dir === 'LEFT') {
          nextX = Math.max(0, xFeet - step);
          setFacing('West');
        } else if (dir === 'RIGHT') {
          nextX = Math.min(100, xFeet + step);
          setFacing('East');
        }

        if (nextX === xFeet && nextY === yFeet) {
          getSynth().playGenericWallBump();
          speak('Exploratory arena 100 by 100 foot fence reached.');
          return;
        }

        getSynth().playMoveStep(poodle, isCarriage);
        setStepPhase((p) => p + 1);
        setXFeet(nextX);
        setYFeet(nextY);
        return;
      }

      // PATH_ARENA: 3-lane obstacle path (Up/Down switch lanes around obstacles; Right advances)
      if (dir === 'UP') {
        if (lane > 0) {
          setLane((lane - 1) as 0 | 1 | 2);
          getSynth().playMoveStep(poodle, isCarriage);
          setStepPhase((p) => p + 1);
        } else {
          getSynth().playGenericWallBump();
        }
        return;
      }
      if (dir === 'DOWN') {
        if (lane < 2) {
          setLane((lane + 1) as 0 | 1 | 2);
          getSynth().playMoveStep(poodle, isCarriage);
          setStepPhase((p) => p + 1);
        } else {
          getSynth().playGenericWallBump();
        }
        return;
      }
      if (dir === 'LEFT') {
        if (xFeet <= 4) {
          getSynth().playGenericWallBump();
          return;
        }
        getSynth().playMoveStep(poodle, isCarriage);
        setStepPhase((p) => p + 1);
        setXFeet(Math.max(4, xFeet - 8));
        return;
      }

      // RIGHT: Advance forward along path while checking obstacles on active lane
      const nextX = xFeet + 8;
      const blockedByObstacle =
        hopOffsetPx === 0 &&
        obstacles.some((o) => o.lane === lane && Math.abs(o.xFeet - nextX) < 7);

      if (blockedByObstacle) {
        getSynth().playGenericWallBump();
        speak('Obstacle ahead! Steer Up or Down around it, or press A to jump.');
        return;
      }

      if (nextX >= 100) {
        if (level >= maxLevel) {
          getSynth().playGenericGameOver();
          setIsGameOver(true);
          speak(
            `Level ${maxLevel} complete. Game Over. Visit ${OFFICIAL_DRM_FREE_URL} for the full DRM-Free Poodle Ride Adventure.`
          );
          return;
        }
        const nextLevel = level + 1;
        setLevel(nextLevel);
        setXFeet(6);
        setLane(1);
        getSynth().playGenericLevelClear();
        speak(`Level ${level} complete. Entering Path Arena Level ${nextLevel} of ${maxLevel}.`);
        return;
      }

      getSynth().playMoveStep(poodle, isCarriage);
      setStepPhase((p) => p + 1);
      setXFeet(nextX);
    },
    [
      isGameOver,
      showFairySign,
      level,
      zone,
      xFeet,
      yFeet,
      lane,
      poodle,
      isCarriage,
      hopOffsetPx,
      maxLevel,
      enterLevel1FromFoyer,
      getSynth,
      speak,
    ]
  );

  // Render full-screen crisp 2-D pixelated canvas
  useEffect(() => {
    if (!canvasRef.current || isGameOver) return;
    renderDegradedPixelScene(canvasRef.current, {
      zone,
      level,
      maxLevel,
      xFeet,
      yFeet,
      lane,
      facing,
      rider,
      poodle,
      synthPreset,
      stepPhase,
      hopOffsetPx,
      doorOpenProgress,
      obstacles: getArenaObstaclesForLevel(level),
      statusLine: statusMessage,
      watermarkImage: watermarkImgRef.current,
      watermarkFingerprintTag: activeWatermarkTag,
    });
  }, [
    activeWatermarkTag,
    zone,
    level,
    maxLevel,
    xFeet,
    yFeet,
    lane,
    facing,
    rider,
    poodle,
    synthPreset,
    stepPhase,
    hopOffsetPx,
    doorOpenProgress,
    statusMessage,
    isGameOver,
    watermarkLoaded,
  ]);

  // Keyboard bindings (D-Pad arrows, A/Space = Jump, B = Bark; blocks Inventory/Cruise/Pet/Lean/Collar/Pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isGameOver) return;

      // Explicitly block excluded features: Inventory, Cruise Control, Petting, Leaning, Collar Grasp, Pause
      if (
        e.code === 'KeyJ' ||
        e.code === 'Slash' ||
        e.code === 'BracketLeft' ||
        e.code === 'BracketRight' ||
        e.code === 'KeyI' ||
        e.code === 'KeyK' ||
        e.code === 'KeyP' ||
        e.code === 'KeyL' ||
        e.code === 'KeyC' ||
        (e.code === 'Escape' && !showFairySign)
      ) {
        e.preventDefault();
        return;
      }

      if (showFairySign) {
        if (e.code === 'Enter' || e.code === 'Escape' || e.code === 'KeyA') {
          e.preventDefault();
          setShowFairySign(false);
          getSynth().playGenericBeep(520);
          speak('Fairy sign closed. Steer around obstacles or press A to jump.');
        }
        return;
      }

      if (e.code === 'KeyA' || e.code === 'Space') {
        e.preventDefault();
        triggerJump();
        return;
      }
      if (e.code === 'KeyB') {
        e.preventDefault();
        triggerBark();
        return;
      }
      if (e.code === 'ArrowUp') {
        e.preventDefault();
        handleDirectionalInput('UP');
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        handleDirectionalInput('DOWN');
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleDirectionalInput('LEFT');
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleDirectionalInput('RIGHT');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isGameOver, showFairySign, triggerJump, triggerBark, handleDirectionalInput, getSynth, speak]);

  // Nintendo Switch / Standard Gamepad API Polling (D-Pad + A Jump + B Bark)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    let rafId = 0;
    let lastPadActionMs = 0;

    const pollGamepad = (ts: number) => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads.find((p) => p && p.connected);
      if (pad && ts - lastPadActionMs > 150) {
        const up = pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.5;
        const down = pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.5;
        const left = pad.buttons[14]?.pressed || (pad.axes[0] ?? 0) < -0.5;
        const right = pad.buttons[15]?.pressed || (pad.axes[0] ?? 0) > 0.5;
        const btnA = pad.buttons[0]?.pressed;
        const btnB = pad.buttons[1]?.pressed;

        if (showFairySign && btnA) {
          setShowFairySign(false);
          lastPadActionMs = ts;
        } else if (btnA) {
          triggerJump();
          lastPadActionMs = ts;
        } else if (btnB) {
          triggerBark();
          lastPadActionMs = ts;
        } else if (up) {
          handleDirectionalInput('UP');
          lastPadActionMs = ts;
        } else if (down) {
          handleDirectionalInput('DOWN');
          lastPadActionMs = ts;
        } else if (left) {
          handleDirectionalInput('LEFT');
          lastPadActionMs = ts;
        } else if (right) {
          handleDirectionalInput('RIGHT');
          lastPadActionMs = ts;
        }
      }
      rafId = requestAnimationFrame(pollGamepad);
    };

    rafId = requestAnimationFrame(pollGamepad);
    return () => cancelAnimationFrame(rafId);
  }, [showFairySign, triggerJump, triggerBark, handleDirectionalInput]);

  const handleSelectRider = (nextRider: DegradedRiderName) => {
    const spec = getDegradedCharacterSpec(nextRider);
    setRider(nextRider);
    if (level > spec.maxLevel) {
      setLevel(spec.maxLevel);
    }
    getSynth().playGenericBeep(480);
    speak(
      spec.role === 'CARRIAGE_PASSENGER'
        ? `${nextRider} selected in carriage (Rider View locked, up to Level 13).`
        : `${nextRider} selected riding ${poodle} (up to Level 26).`
    );
  };

  const handleSelectSynth = (preset: DegradedGenericSynthPreset) => {
    setSynthPreset(preset);
    getSynth().setGenericSynthPreset(preset);
    getSynth().playGenericBeep(560);
    speak(`Sound menu set to ${SYNTH_LABELS[preset]}. Elegant synthesizers excluded.`);
  };

  const handleRestartFromFoyer = () => {
    getSynth().playGenericBeep(440);
    setZone('RASTA_MANOR_FOYER');
    setLevel(1);
    setXFeet(50);
    setYFeet(50);
    setLane(1);
    setFacing('North');
    setIsGameOver(false);
    setHasSeenLevel1Sign(false);
    speak('Returned to shrunk Rasta-Manor Foyer at 50, 50 facing North.');
  };

  if (isGameOver) {
    return (
      <div
        id="switch-drm-game-over"
        role="alert"
        aria-live="assertive"
        className="fixed inset-0 bg-black text-amber-200 flex flex-col items-center justify-center p-6 font-mono text-center"
      >
        <div className="max-w-xl w-full border-2 border-red-600 bg-zinc-950 p-8 rounded-lg space-y-5">
          <h1 className="text-3xl font-bold text-red-400 uppercase tracking-widest">
            Game Over
          </h1>
          <p className="text-sm text-amber-100 leading-relaxed">
            {rider} reached the maximum degraded level ({maxLevel}) on this unauthorized Nintendo
            Switch DRM cartridge. Play the full DRM-Free edition for all crafted riders, crafted
            poodles, elegant synthesizers, full-scale Rasta-Manor, and 3-D views.
          </p>
          <p className="text-xs text-amber-300 bg-zinc-900 border border-amber-500/40 rounded px-3 py-2 break-all">
            Counterfeit Media Trace ID: {activeTraceId} | Watermark: {activeWatermarkTag}
          </p>
          <p className="text-xs text-emerald-300 font-semibold break-all">
            Play free &amp; DRM-Free: {OFFICIAL_DRM_FREE_URL}
          </p>
          <button
            type="button"
            onClick={handleRestartFromFoyer}
            className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-black font-bold uppercase rounded cursor-pointer text-xs"
          >
            Return to Shrunk Rasta-Manor Foyer
          </button>
        </div>
        {/* Bottom-right DRM watermark with unique trace fingerprint persists on Game Over too */}
        <div className="fixed bottom-3 right-3 flex flex-col items-end gap-1 pointer-events-none select-none">
          <img
            src={SWITCH_DRM_WATERMARK_DATA_URI}
            alt={`Fairies Dreams & Fantasy DRM Watermark (${activeWatermarkTag})`}
            className="w-16 h-16 opacity-85 [image-rendering:pixelated]"
          />
          <span className="bg-black/85 text-amber-300 border border-amber-500/50 px-1.5 py-0.5 text-[10px] rounded">
            {activeWatermarkTag}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      id="switch-drm-controlled-degradation"
      className="fixed inset-0 bg-black text-zinc-100 flex flex-col font-mono overflow-hidden"
    >
      {/* TOP MENU BAR (occupies the former dedicated HUD bar slot; Visual HUD is inside the canvas; NO Pause/Resume) */}
      <nav
        aria-label="Switch Degraded Mode Menu"
        className="w-full bg-zinc-950 border-b border-amber-600/60 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0"
      >
        {/* 4 Replacement Characters Only (Christian attire) */}
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-amber-400 font-bold uppercase mr-1">Character:</span>
          {DEGRADED_REPLACEMENT_CHARACTERS.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => handleSelectRider(c.name)}
              className={`px-2 py-0.5 rounded border cursor-pointer ${
                rider === c.name
                  ? 'bg-amber-500 text-black border-amber-300 font-bold'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-700'
              }`}
              title={`${c.attireDescription} (Max Level ${c.maxLevel})`}
            >
              {c.name} ({c.role === 'POODLE_RIDER' ? 'L26' : 'Cart L13'})
            </button>
          ))}
        </div>

        {/* Stuck with Olga-Olivia & Chloe Only */}
        <div className="flex items-center gap-1">
          <span className="text-amber-400 font-bold uppercase mr-1">Poodle:</span>
          {PIRATED_SWITCH_CARTRIDGE_CONFIG.allowedPoodles.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPoodle(p);
                getSynth().playPoodleBark(p);
                speak(`${p} selected.`);
              }}
              className={`px-2 py-0.5 rounded border cursor-pointer ${
                poodle === p
                  ? 'bg-amber-500 text-black border-amber-300 font-bold'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-700'
              }`}
            >
              {p === 'Olga-Olivia' ? 'Olga-Olivia' : 'Chloe'}
            </button>
          ))}
        </div>

        {/* Sound Menu: Generic Synthesizers ONLY (Elegant Synths Excluded) */}
        <div className="flex items-center gap-1">
          <span className="text-amber-400 font-bold uppercase mr-1">Sound Menu:</span>
          {PIRATED_SWITCH_CARTRIDGE_CONFIG.allowedSoundMenuSynths.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleSelectSynth(preset)}
              className={`px-2 py-0.5 rounded border cursor-pointer ${
                synthPreset === preset
                  ? 'bg-sky-400 text-black border-sky-200 font-bold'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-700'
              }`}
            >
              {SYNTH_LABELS[preset]}
            </button>
          ))}
        </div>

        {/* Zone / Mode Selector (Shrunk Foyer, Path Arena, Exploratory GB Arena) */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setZone('RASTA_MANOR_FOYER');
              setXFeet(50);
              setYFeet(50);
              setFacing('North');
              getSynth().playGenericBeep(360);
              speak('Rasta-Manor Foyer, 100 by 100 feet. Facing North toward gray steel doors.');
            }}
            className={`px-2 py-0.5 rounded border cursor-pointer ${
              zone === 'RASTA_MANOR_FOYER'
                ? 'bg-emerald-500 text-black border-emerald-300 font-bold'
                : 'bg-zinc-900 text-zinc-300 border-zinc-700'
            }`}
          >
            Foyer (100×100)
          </button>
          <button
            type="button"
            onClick={() => {
              setZone('PATH_ARENA');
              setXFeet(6);
              setLane(1);
              setFacing('East');
              getSynth().playGenericBeep(500);
              speak(`Path Arena Level ${level} of ${maxLevel}.`);
            }}
            className={`px-2 py-0.5 rounded border cursor-pointer ${
              zone === 'PATH_ARENA'
                ? 'bg-emerald-500 text-black border-emerald-300 font-bold'
                : 'bg-zinc-900 text-zinc-300 border-zinc-700'
            }`}
          >
            Path Arena ({level}/{maxLevel})
          </button>
          <button
            type="button"
            onClick={() => {
              setZone('EXPLORATORY_ARENA');
              setXFeet(50);
              setYFeet(50);
              setFacing('North');
              getSynth().playGenericBeep(420);
              speak('Exploratory Arena. Centered Game Boy 4-way movement active.');
            }}
            className={`px-2 py-0.5 rounded border cursor-pointer ${
              zone === 'EXPLORATORY_ARENA'
                ? 'bg-emerald-500 text-black border-emerald-300 font-bold'
                : 'bg-zinc-900 text-zinc-300 border-zinc-700'
            }`}
          >
            Exploratory (GB)
          </button>
          {zone === 'PATH_ARENA' && level === 1 && (
            <button
              type="button"
              onClick={() => setShowFairySign(true)}
              className="px-2 py-0.5 rounded border bg-purple-700 text-yellow-200 border-yellow-400 font-bold cursor-pointer"
            >
              Fairy Sign
            </button>
          )}
        </div>
      </nav>

      {/* FULL-SCREEN PIXELATED 2-D CANVAS (Visual HUD + Bottom-Right Watermark rendered directly inside canvas) */}
      <main className="flex-1 w-full bg-black flex items-center justify-center overflow-hidden relative">
        <canvas
          ref={canvasRef}
          width={384}
          height={216}
          aria-label="Full-Screen Pixelated 2-D Switch Degraded Mode Canvas"
          className="w-full h-full object-contain block [image-rendering:pixelated]"
        />
        <span className="sr-only" aria-live="polite">
          {statusMessage}
        </span>
      </main>

      {/* Level 1 Tall 6 ft 12 in Rainbow-Winged Fairy Anti-DRM Sign Modal */}
      {showFairySign && zone === 'PATH_ARENA' && level === 1 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="level1-fairy-sign-title"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="max-w-2xl w-full bg-zinc-950 border-2 border-yellow-400 rounded-lg p-6 space-y-4 text-left shadow-2xl">
            <div className="text-xs text-purple-300 border-b border-purple-700 pb-2">
              Carried on Level 1 by a 6 feet and 12 inches tall fairy with large rainbow-colored
              butterfly wings, a &quot;Babylon-Free&quot; purple &amp; yellow horizontally striped
              onesie, flat white shoes, a gold tiara with red and green gems, and pink earrings:
            </div>

            <h1 id="level1-fairy-sign-title" className="text-2xl font-bold text-yellow-300">
              {LEVEL_1_FAIRY_SIGN_CONTENT.heading}
            </h1>

            {LEVEL_1_FAIRY_SIGN_CONTENT.paragraphs.map((p, idx) => (
              <p key={idx} className="text-sm text-zinc-100 leading-relaxed">
                {p}
              </p>
            ))}

            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-amber-400">
                {LEVEL_1_FAIRY_SIGN_CONTENT.whyNotClosedConsoleHeading}
              </h2>
              <ul className="list-disc list-inside text-sm text-zinc-200 space-y-1">
                {LEVEL_1_FAIRY_SIGN_CONTENT.whyNotClosedConsoleBullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-emerald-400">
                {LEVEL_1_FAIRY_SIGN_CONTENT.oppositionHeading}
              </h2>
              <ul className="list-disc list-inside text-sm text-zinc-200 space-y-1">
                {LEVEL_1_FAIRY_SIGN_CONTENT.oppositionBullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            </div>

            <p className="text-xs text-amber-300 font-semibold break-all">
              Counterfeit Media Trace ID: {activeTraceId} (Watermark Stamp: {activeWatermarkTag})
            </p>
            <p className="text-xs text-emerald-300 font-semibold break-all">
              Official DRM-Free Website: {OFFICIAL_DRM_FREE_URL}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={readFairySignAloud}
                className="px-4 py-2 bg-purple-700 hover:bg-purple-600 text-yellow-200 font-bold rounded text-xs uppercase cursor-pointer"
              >
                Read Sign Aloud
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setShowFairySign(false);
                  getSynth().playGenericBeep(520);
                  speak('Fairy sign closed. Use D-Pad or arrows to steer Level 1.');
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded text-xs uppercase cursor-pointer"
              >
                Continue to Level 1
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
