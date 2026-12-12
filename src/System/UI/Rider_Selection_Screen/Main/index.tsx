/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RiderCharacter } from '@/src/types';
import { RiderTabControl, RiderSelectionTab } from '../Tab_Control';
import { BabylonFreeRidersGrid } from '../Babylon-Free';
import { NotYetCategorizedRiders } from '../Not_Yet_Categorized';

interface RiderSelectionMainProps {
  babylonFreeRiders: RiderCharacter[];
  uncategorizedRiders: RiderCharacter[];
  selectedRider: RiderCharacter;
  onSelectRider: (rider: RiderCharacter) => void;
  onNext: () => void;
}

export const RiderSelectionMain: React.FC<RiderSelectionMainProps> = ({
  babylonFreeRiders,
  uncategorizedRiders,
  selectedRider,
  onSelectRider,
  onNext
}) => {
  const [activeTab, setActiveTab] = useState<RiderSelectionTab>('Babylon-Free');

  const riderId = selectedRider.id || selectedRider.name.toLowerCase();

  return (
    <main className="flex-grow flex flex-col items-center w-full max-w-6xl mx-auto px-2">
      <div className="text-center mb-4">
        <h2 className="text-2xl md:text-3xl font-black uppercase text-pink-400 mb-1 tracking-tight">
          Choose A Rider
        </h2>
        <p className="text-sm text-stone-300 max-w-xl mx-auto">
          Each rider varies in size, background, and perspective. Sovereign and Babylon-Free.
        </p>
      </div>

      <RiderTabControl
        activeTab={activeTab}
        onTabChange={setActiveTab}
        babylonFreeCount={babylonFreeRiders.length}
        uncategorizedCount={uncategorizedRiders.length}
      />

      {activeTab === 'Babylon-Free' ? (
        <BabylonFreeRidersGrid
          riders={babylonFreeRiders}
          selectedRiderId={riderId}
          onSelect={onSelectRider}
        />
      ) : (
        <NotYetCategorizedRiders
          riders={uncategorizedRiders}
          selectedRiderId={riderId}
          onSelect={onSelectRider}
        />
      )}

      {/* Rider Description Panel */}
      <div className="w-full max-w-3xl my-6 bg-black/90 border border-pink-900/70 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-pink-950 pb-3 mb-4">
          <h3 className="text-xl font-black uppercase text-pink-400 tracking-wider">
            Rider Description: {selectedRider.name}
          </h3>
          <span
            className="w-4 h-4 rounded-full border border-white/20"
            style={{ backgroundColor: selectedRider.skinColor }}
            title={`Skin Tone: ${selectedRider.skinColor}`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between border-b border-stone-800/80 pb-2">
            <span className="text-stone-400 uppercase font-mono text-xs">Height</span>
            <span className="text-stone-100 font-semibold">{selectedRider.height}</span>
          </div>
          <div className="flex justify-between border-b border-stone-800/80 pb-2">
            <span className="text-stone-400 uppercase font-mono text-xs">Ethnicity</span>
            <span className="text-stone-100 font-semibold">{selectedRider.ethnicity}</span>
          </div>
          <div className="flex justify-between border-b border-stone-800/80 pb-2">
            <span className="text-stone-400 uppercase font-mono text-xs">Heritage / Faith</span>
            <span className="text-stone-100 font-semibold">{selectedRider.heritage || 'Rastafarian'}</span>
          </div>
          <div className="flex justify-between border-b border-stone-800/80 pb-2">
            <span className="text-stone-400 uppercase font-mono text-xs">Hair</span>
            <span className="text-stone-100 font-semibold">{selectedRider.hair}</span>
          </div>
          <div className="flex justify-between border-b border-stone-800/80 pb-2">
            <span className="text-stone-400 uppercase font-mono text-xs">Footwear</span>
            <span className="text-stone-100 font-semibold">{selectedRider.shoes}</span>
          </div>
          <div className="flex justify-between border-b border-stone-800/80 pb-2">
            <span className="text-stone-400 uppercase font-mono text-xs">Gender</span>
            <span className="text-stone-100 font-semibold">{selectedRider.gender}</span>
          </div>
          <div className="flex justify-between border-b border-stone-800/80 pb-2 md:col-span-2">
            <span className="text-stone-400 uppercase font-mono text-xs">Outfit</span>
            <span className="text-stone-100 font-semibold">{selectedRider.outfit}</span>
          </div>
        </div>
      </div>

      {/* Next Confirmation Button */}
      <div className="w-full max-w-xs flex justify-center mb-6">
        <button
          onClick={onNext}
          className="w-full py-4 px-8 bg-pink-600 hover:bg-pink-500 text-white font-black text-xl uppercase tracking-widest rounded-xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-[0_0_25px_rgba(236,72,153,0.5)] cursor-pointer text-center"
        >
          Next&gt;
        </button>
      </div>
    </main>
  );
};

export default RiderSelectionMain;
