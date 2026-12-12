/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { PoodleOption } from '@/src/System/AI/In-Game/Category/UI/Initial_Mount_Selection_Screen/Poodle/Crafted';
import { MountSelectionTabs, MountSelectionTab } from './Tabs';
import { CraftedPoodleGrid } from '../Poodle/Crafted';
import { ClassicPoodleGrid } from '../Poodle/Classic';
import { MountPagination } from './Pagination';
import { getPoodleNarration } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Animal/Poodle';
import { RiderCharacter } from '@/src/types';

interface MountSelectionMainProps {
  craftedPoodles: PoodleOption[];
  classicPoodles: PoodleOption[];
  selectedPoodle: PoodleOption;
  onSelectPoodle: (poodle: PoodleOption) => void;
  onStart: (poodle: PoodleOption) => void;
  onBack: () => void;
  selectedRider?: RiderCharacter | null;
}

export const MountSelectionMain: React.FC<MountSelectionMainProps> = ({
  craftedPoodles,
  classicPoodles,
  selectedPoodle,
  onSelectPoodle,
  onStart,
  onBack,
  selectedRider
}) => {
  const [activeTab, setActiveTab] = useState<MountSelectionTab>('CRAFTED');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const activePoodles = activeTab === 'CRAFTED' ? craftedPoodles : classicPoodles;
  const totalPages = Math.max(1, Math.ceil(activePoodles.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedPoodles = activePoodles.slice(startIndex, startIndex + itemsPerPage);

  const profile = getPoodleNarration(selectedPoodle.name);

  // Dynamic canvas preview of the selected poodle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let startTime = Date.now();

    const render = () => {
      const time = (Date.now() - startTime) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 25;
      const breathing = Math.sin(time * 3) * 2;

      // Draw shadow
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 60, 80, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Front body sphere
      const bodyGrad = ctx.createRadialGradient(cx - 15, cy - 10, 5, cx, cy, 60);
      bodyGrad.addColorStop(0, '#ffffff');
      bodyGrad.addColorStop(1, selectedPoodle.previewColor === '#FFFFFF' ? '#e0e0e0' : selectedPoodle.previewColor);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 55 + breathing, 0, Math.PI * 2);
      ctx.fill();

      // Neck
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(cx - 18, cy - 80, 36, 45);

      // Head sphere
      const headY = cy - 90;
      const headGrad = ctx.createRadialGradient(cx - 10, headY - 10, 3, cx, headY, 40);
      headGrad.addColorStop(0, '#ffffff');
      headGrad.addColorStop(1, selectedPoodle.previewColor === '#FFFFFF' ? '#e5e5e5' : selectedPoodle.previewColor);
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(cx, headY, 36, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      const earColor = selectedPoodle.name.includes('Anninne') ? '#ff8c00' : selectedPoodle.previewColor;
      ctx.fillStyle = earColor;
      ctx.beginPath();
      ctx.ellipse(cx - 36, headY + 5, 14, 32, 0.2, 0, Math.PI * 2);
      ctx.ellipse(cx + 36, headY + 5, 14, 32, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Tiara
      ctx.fillStyle = selectedPoodle.previewTiaraColor;
      ctx.beginPath();
      ctx.moveTo(cx - 24, headY - 32);
      ctx.lineTo(cx, headY - 52);
      ctx.lineTo(cx + 24, headY - 32);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#0000ff';
      ctx.beginPath();
      ctx.arc(cx - 10, headY - 4, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 10, headY - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Nose
      const noseColor = selectedPoodle.category === 'Classic' ? '#ffb6c1' : selectedPoodle.name.includes('Anninne') ? '#ff6347' : '#ff69b4';
      ctx.fillStyle = noseColor;
      ctx.beginPath();
      ctx.ellipse(cx, headY + 6, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tail
      ctx.strokeStyle = bodyGrad;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx + 40, cy + 10);
      ctx.quadraticCurveTo(cx + 70, cy - 20, cx + 80, cy - 50);
      ctx.stroke();
      // Tail pom-pom
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx + 80, cy - 50, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [selectedPoodle]);

  return (
    <main className="flex-grow flex flex-col items-center w-full max-w-6xl mx-auto px-2">
      <div className="w-full text-center mb-4">
        <h2 className="text-2xl md:text-3xl font-black uppercase text-pink-400 mb-1 tracking-tight">
          Pick A Poodle To Ride
        </h2>
        <p className="text-sm text-stone-300 max-w-xl mx-auto">
          Crafted poodles and classic heritage mounts. Designed exclusively for riding with 64-bit acoustic synthesis.
        </p>
      </div>

      <MountSelectionTabs
        activeTab={activeTab}
        onTabChange={(t) => {
          setActiveTab(t);
          setCurrentPage(1);
          const first = t === 'CRAFTED' ? craftedPoodles[0] : classicPoodles[0];
          if (first) onSelectPoodle(first);
        }}
        craftedCount={craftedPoodles.length}
        classicCount={classicPoodles.length}
      />

      <div className="w-full mb-6">
        {activeTab === 'CRAFTED' ? (
          <CraftedPoodleGrid
            poodles={displayedPoodles}
            selectedPoodleId={selectedPoodle.id}
            onSelect={onSelectPoodle}
          />
        ) : (
          <ClassicPoodleGrid
            poodles={displayedPoodles}
            selectedPoodleId={selectedPoodle.id}
            onSelect={onSelectPoodle}
          />
        )}

        <MountPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Poodle Preview & Description Section */}
      <div className="w-full max-w-4xl bg-black/90 border border-pink-900/70 rounded-2xl p-6 shadow-2xl backdrop-blur-md grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-pink-950 bg-neutral-950/80">
          <canvas
            ref={canvasRef}
            width={240}
            height={200}
            className="w-full h-auto max-w-[240px]"
            aria-label={`${selectedPoodle.name} visual preview`}
          />
          <div className="text-xs font-mono text-pink-400 mt-2 font-bold">
            {selectedPoodle.name}
          </div>
          <div className="text-[11px] text-stone-400">
            {selectedPoodle.category} Class // {selectedPoodle.barkType} Bark
          </div>
        </div>

        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center justify-between border-b border-pink-950 pb-2">
            <h3 className="text-lg font-black uppercase text-pink-400">
              Mount Profile: {selectedPoodle.name}
            </h3>
            <span className="text-xs font-mono text-pink-300 px-2 py-0.5 rounded bg-pink-950 border border-pink-800">
              {selectedPoodle.shoulderHeight}
            </span>
          </div>

          <p className="text-xs text-stone-300 leading-relaxed">
            {profile?.fullBio || selectedPoodle.coatColor}
          </p>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-stone-300 bg-neutral-950/70 p-3 rounded-lg border border-pink-950">
            <div>• Length: {selectedPoodle.length}</div>
            <div>• Width: {selectedPoodle.width}</div>
            <div>• Tiara: {selectedPoodle.tiara}</div>
            <div>• Collar: {selectedPoodle.collar}</div>
            <div className="col-span-2">• Nose: {selectedPoodle.nose}</div>
            {selectedRider && (
              <div className="col-span-2 text-pink-300 pt-1 border-t border-pink-950">
                • Ridden by: {selectedRider.name} ({selectedRider.height})
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Buttons: < Go Back and Ride Now */}
      <div className="w-full max-w-md mt-8 flex gap-4">
        <button
          onClick={onBack}
          className="cursor-pointer flex-1 font-black uppercase tracking-widest py-4 px-6 rounded-xl transition-all text-sm md:text-base border-2 border-pink-600 text-pink-400 hover:bg-pink-600 hover:text-white hover:scale-[1.01] active:scale-95 text-center"
        >
          &lt; Go Back
        </button>

        <button
          onClick={() => onStart(selectedPoodle)}
          className="cursor-pointer flex-[2] font-black uppercase tracking-widest py-4 px-8 rounded-xl transition-all text-sm md:text-base bg-pink-600 hover:bg-pink-500 text-white shadow-[0_0_25px_rgba(236,72,153,0.5)] hover:scale-[1.02] active:scale-95 text-center"
        >
          Ride Now
        </button>
      </div>
    </main>
  );
};

export default MountSelectionMain;
