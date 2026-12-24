/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Modal/Touch_Commands/index.tsx
 *
 * Exclusive Touch Commands & Mobile Portrait Guide Modal for Phones and Tablets.
 * Displayed exclusively on phones and tablets (hidden on desktop PCs).
 * Documents:
 * - Multi-touch D-Pad & Action Buttons
 * - Dual-Role "A" Button (Jump + Interact) on Touchscreen & Game Controllers (Xbox/Nintendo/PlayStation)
 * - Expandable / Collapsible Scientific Accessibility Deck ("More Controls")
 * - Retro Upper-Landscape vs. Full-Vertical Portrait Screen Switch
 * - Automatic Keyboard & Game Controller Hide/Restore Modality
 */

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Hand, Gamepad2, Monitor, Info } from 'lucide-react';

export interface TouchCommandsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TouchCommandsModal: React.FC<TouchCommandsModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const primaryTouchCommands = [
    { control: 'D-Pad Up / Down', action: 'Move Forward / Reverse' },
    { control: 'D-Pad Left / Right', action: 'Turn Left / Turn Right' },
    { control: 'A • Jump / Interact', action: 'Jump (or Interact near objects & prompts)' },
    { control: 'Bark Button', action: 'Elegant / Authentic Poodle Bark' },
    { control: 'Interact Button', action: 'Doors, Elevators, Valves, Toys & Prompts' },
    { control: 'Pause / Resume', action: 'Pause or Resume Adventure' },
    { control: 'HUD Button', action: 'Spoken HUD Status Readout' },
    { control: 'More Controls', action: 'Expand / Collapse Scientific Deck' },
  ];

  const expandedDeckCommands = [
    { control: 'Pet', action: 'Pet Your Poodle' },
    { control: 'Lean', action: 'Toggle Leaning Forward' },
    { control: 'Collar', action: 'Grasp / Release Collar' },
    { control: 'Rider / POV', action: 'Switch Rider & POV Camera View' },
    { control: 'Gait', action: 'Cycle Poodle Gait Speed' },
    { control: 'Bag', action: 'Open / Close Inventory' },
    { control: 'Inspect', action: 'Inspect Current Arena & Landmarks' },
    { control: 'Poodles', action: 'Open Poodle Selection Menu' },
  ];

  const portraitBarCommands = [
    { control: 'Poodle Ride Adventure (Left)', action: 'Return to Landing Page' },
    { control: 'Retro / Vertical Switch', action: 'Toggle Upper Retro Screen or Full Vertical' },
    { control: 'Menu Toggle', action: 'Collapse / Expand Top Menu Bar for Extra Room' },
    { control: 'Touch Button (When Hidden)', action: 'Restore Touch Deck After Keyboard Use' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="touch-commands-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="touch-commands-modal-title"
          className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            id="touch-commands-modal-container"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            className="w-full max-w-2xl bg-[#161618] border-2 border-pink-700/60 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[88dvh]"
          >
            {/* Header */}
            <div
              id="touch-commands-modal-header"
              className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#1f1f23] shrink-0"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-pink-600/20 rounded-xl border border-pink-500/40">
                  <Hand className="text-pink-400 w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="touch-commands-modal-title"
                    className="text-lg sm:text-xl font-black text-white uppercase tracking-tight leading-none"
                  >
                    Touch Commands
                  </h2>
                  <p className="text-[11px] text-pink-300/80 font-mono mt-1">
                    Phones &amp; Tablets Portrait Mode • Auto-Adaptive Input
                  </p>
                </div>
              </div>
              <button
                id="touch-commands-modal-close"
                type="button"
                onClick={onClose}
                aria-label="Close Touch Commands"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-white/10 rounded-full transition-colors text-zinc-400 hover:text-white cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            {/* Body */}
            <div
              id="touch-commands-modal-body"
              className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1"
            >
              {/* Primary Controls */}
              <section aria-label="Primary Touch Controls">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-pink-400 mb-3">
                  Primary Handheld Touch Deck
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {primaryTouchCommands.map((cmd, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between p-3 bg-zinc-900/90 rounded-xl border border-zinc-800"
                    >
                      <span className="text-xs font-mono font-bold text-pink-300">
                        {cmd.control}
                      </span>
                      <span className="text-sm text-zinc-200 mt-0.5">{cmd.action}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Expandable Scientific Accessibility Deck */}
              <section aria-label="Expandable Scientific Accessibility Deck">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400 mb-3">
                  Expandable Scientific Deck (&ldquo;More Controls&rdquo;)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {expandedDeckCommands.map((cmd, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2.5 bg-zinc-900/80 rounded-xl border border-zinc-800"
                    >
                      <span className="text-xs font-bold text-emerald-300 shrink-0">
                        {cmd.control}
                      </span>
                      <span className="text-xs text-zinc-300 text-right">{cmd.action}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Portrait Top Bar */}
              <section aria-label="Portrait Mode Bar Controls">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400 mb-3 flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Portrait Screen &amp; Menu Bar</span>
                </h3>
                <div className="space-y-2">
                  {portraitBarCommands.map((cmd, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 p-2.5 bg-zinc-900/80 rounded-xl border border-zinc-800"
                    >
                      <span className="text-xs font-mono font-bold text-sky-300">
                        {cmd.control}
                      </span>
                      <span className="text-xs text-zinc-300">{cmd.action}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Automatic Keyboard & Game Controller Info */}
              <div className="p-4 bg-emerald-950/35 rounded-xl border border-emerald-700/40 flex gap-3">
                <div className="p-2 bg-emerald-500/20 rounded-lg self-start shrink-0">
                  <Gamepad2 className="text-emerald-400 w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-emerald-300 font-bold text-xs uppercase tracking-wider">
                    Automatic Keyboard &amp; Game Controller Switching
                  </h4>
                  <p className="text-zinc-300 text-xs leading-relaxed">
                    Touchscreen controls automatically hide whenever you type on a connected physical keyboard or connect an Xbox, Nintendo, PlayStation, or HID game controller, and automatically return when your controller disconnects (or by tapping <strong>Touch</strong> in the top bar).
                  </p>
                  <p className="text-emerald-200/90 text-xs leading-relaxed flex items-start gap-1.5 pt-1">
                    <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-400" />
                    <span>
                      <strong>Game Controller &ldquo;A&rdquo; Button:</strong> Scientifically triggers both <strong>Jump</strong> during exploration and <strong>Interact</strong> when near doors, toys, elevators, or active prompts.
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              id="touch-commands-modal-footer"
              className="px-5 py-3.5 bg-[#1f1f23] border-t border-zinc-800 flex justify-end shrink-0"
            >
              <button
                id="touch-commands-modal-close-btn"
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-7 py-2 bg-pink-600 hover:bg-pink-500 text-white font-black uppercase tracking-wider rounded-xl transition-all active:scale-95 shadow-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
