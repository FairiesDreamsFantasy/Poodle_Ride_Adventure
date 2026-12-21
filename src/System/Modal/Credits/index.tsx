/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface CreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreditsModal: React.FC<CreditsModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="credits-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl bg-stone-900 border-2 border-pink-500 rounded-3xl p-8 shadow-2xl overflow-hidden"
          >
            <button
              type="button"
              className="absolute top-4 right-4 text-stone-400 hover:text-white cursor-pointer transition-colors p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-pink-400"
              onClick={onClose}
              aria-label="Close Credits"
            >
              <X size={32} />
            </button>

            <h2
              id="credits-title"
              className="text-4xl font-black text-pink-500 uppercase italic mb-8 tracking-tighter"
            >
              Poodle Ride Credits
            </h2>

            <div className="space-y-6 text-stone-300 overflow-y-auto max-h-[60vh] pr-4 custom-scrollbar">
              <section>
                <h3 className="text-pink-400 font-bold uppercase text-sm mb-2">
                  Development &amp; Artistic Direction
                </h3>
                <p className="text-lg">Fairies Dreams &amp; Fantasy Arcade Staff</p>
                <p className="text-stone-400 italic">
                  &quot;Poodle Ride Adventure is a work of art, a Rastafarian dream, and an exercise in pure craftsmanship.&quot;
                </p>
              </section>

              <section>
                <h3 className="text-pink-400 font-bold uppercase text-sm mb-2">
                  Crafted Poodles &amp; Riders
                </h3>
                <ul className="space-y-1">
                  <li>
                    <span className="text-white font-bold">Abigay Rose Kone</span> — Majestic Massive White Poodle (400ms 1-2-3 Gallop)
                  </li>
                  <li>
                    <span className="text-white font-bold">Anninne-Amelia Rose Julisus</span> — Crafted Poodle with Shiny Tan Skin &amp; 45° Tail Stance
                  </li>
                  <li>
                    <span className="text-white font-bold">Dymond Daisy Qin-Reynolds</span> — Story Book Crafted Poodle Partner
                  </li>
                  <li>
                    <span className="text-white font-bold">Abigail Marigold Kenyatta</span> — Ally Crafted Poodle (300ms 1-2-3 Gallop)
                  </li>
                  <li>
                    <span className="text-white font-bold">Fairy-Rider &amp; Allies</span> — Protagonists of Rasta-Manor &amp; Zion
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="text-pink-400 font-bold uppercase text-sm mb-2">
                  Accessibility, Controls &amp; AI Kinematics
                </h3>
                <p>Keyboard-First &amp; Screen-Reader Accessible Design</p>
                <p className="text-stone-400 text-xs italic">
                  Cedella &amp; Arden Denis Keyboard Layouts (Adjustable Gait &amp; Smart Gait), In-Game Spatial Radar, and Scientific Running Jump Calibration.
                </p>
              </section>

              <section>
                <h3 className="text-pink-400 font-bold uppercase text-sm mb-2">
                  Visuals &amp; Audio Craftsmanship
                </h3>
                <p>Bespoke 2-D, Simulated 3-D &amp; Active 3-D Rendering + 64-Bit / Yamaha FM &amp; Dynamic Reverb Synthesis</p>
                <p className="text-stone-400 text-xs italic">
                  All character designs, animations, vocal barks, and Rasta-Manor soundscapes are original handcrafted works.
                </p>
              </section>

              <section>
                <h3 className="text-pink-400 font-bold uppercase text-sm mb-2">
                  DRM-Free Software Freedom &amp; License
                </h3>
                <p>Artistic Assets licensed under Creative Commons BY-SA 4.0 International</p>
                <p>Source Code licensed under GNU GPL v3.0 (Anti-Tivoization &amp; Copyleft Enforced)</p>
              </section>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex justify-center">
              <button
                type="button"
                autoFocus
                onClick={onClose}
                className="px-12 py-3 bg-pink-600 hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-300 text-white font-bold rounded-full transition-all active:scale-95 shadow-lg shadow-pink-600/20 cursor-pointer"
              >
                Close Credits
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
