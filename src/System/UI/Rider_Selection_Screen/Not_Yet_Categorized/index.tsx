/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RiderCharacter } from '@/src/types';

interface NotYetCategorizedRidersProps {
  riders: RiderCharacter[];
  selectedRiderId: string;
  onSelect: (rider: RiderCharacter) => void;
}

export const NotYetCategorizedRiders: React.FC<NotYetCategorizedRidersProps> = ({
  riders,
  selectedRiderId,
  onSelect
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto my-6 p-6 rounded-xl border border-stone-800 bg-neutral-950/80">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-stone-200">Riders Pending Categorization</h3>
        <p className="text-xs text-stone-400">
          These riders have not yet completed standard categorization. Babylon-Free standards apply strictly.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {riders.map(rider => {
          const riderId = rider.id || rider.name.toLowerCase();
          const isActive = selectedRiderId === riderId;
          return (
            <button
              key={riderId}
              onClick={() => onSelect(rider)}
              className={`p-4 rounded-lg border text-left transition-all ${
                isActive
                  ? 'border-pink-500 bg-pink-950/30 text-pink-200'
                  : 'border-stone-800 bg-stone-900/50 text-stone-300 hover:border-stone-600'
              }`}
            >
              <div className="font-bold text-base">{rider.name}</div>
              <div className="text-xs text-stone-400 mt-1">{rider.height}</div>
              <div className="text-xs text-stone-500 italic mt-0.5">{rider.outfit}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default NotYetCategorizedRiders;
