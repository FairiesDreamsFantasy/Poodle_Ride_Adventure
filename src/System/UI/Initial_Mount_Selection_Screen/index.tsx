/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { RiderCharacter } from '@/src/types';
import {
  CRAFTED_POODLE_OPTIONS,
  PoodleOption
} from '@/src/System/AI/In-Game/Category/UI/Initial_Mount_Selection_Screen/Poodle/Crafted';
import { CLASSIC_POODLE_OPTIONS } from '@/src/System/AI/In-Game/Category/UI/Initial_Mount_Selection_Screen/Poodle/Classic';
import { MountSelectionHeader } from './Header';
import { MountSelectionMain } from './Main';
import { MountSelectionFooter } from './Footer';
import { SoundManager } from '@/src/System/Sound/SoundManager';

export * from './Header';
export * from './Main';
export * from './Footer';
export * from './Poodle';

export interface InitialMountSelectionScreenProps {
  selectedRider?: RiderCharacter | null;
  onSelectMount: (poodle: PoodleOption) => void;
  onBack: () => void;
}

/**
 * Initial Mount Selection Screen
 * Enforces SILENT SCREENS policy (does NOT speak TTS).
 * Triggers authentic elegant bark only upon button activation.
 */
export const InitialMountSelectionScreen: React.FC<InitialMountSelectionScreenProps> = ({
  selectedRider,
  onSelectMount,
  onBack
}) => {
  const [selectedPoodle, setSelectedPoodle] = useState<PoodleOption>(CRAFTED_POODLE_OPTIONS[0]);
  const audioRef = useRef<SoundManager | null>(null);

  const getAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new SoundManager();
    }
    return audioRef.current;
  };

  const handleSelectPoodle = (poodle: PoodleOption) => {
    setSelectedPoodle(poodle);
    try {
      const audio = getAudio();
      audio.init();
      // Authentic bark synthesis on selection: BOW for crafted poodles, Classic_A for Classic White Poodle
      audio.playPoodleBark(0, 0, 0, 'Foyer', poodle.name, poodle.barkType);
    } catch (e) {
      console.warn('Bark synthesis on poodle selection:', e);
    }
  };

  const handleStart = (poodle: PoodleOption) => {
    onSelectMount(poodle);
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-black via-neutral-950 to-stone-950 text-white font-sans flex flex-col p-4 md:p-8 relative overflow-hidden"
      id="Initial_Mount_Selection_Screen"
    >
      <div className="relative z-10 flex flex-col flex-grow">
        <MountSelectionHeader onBack={onBack} />
        <MountSelectionMain
          craftedPoodles={CRAFTED_POODLE_OPTIONS}
          classicPoodles={CLASSIC_POODLE_OPTIONS}
          selectedPoodle={selectedPoodle}
          onSelectPoodle={handleSelectPoodle}
          onStart={handleStart}
          onBack={onBack}
          selectedRider={selectedRider}
        />
        <MountSelectionFooter />
      </div>
    </div>
  );
};

export default InitialMountSelectionScreen;
