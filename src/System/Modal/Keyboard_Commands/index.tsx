/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Keyboard, Info, Compass, Sparkles, SlidersHorizontal } from 'lucide-react';

export type InstalledKeyboardLayout = 'Cedella' | 'Arden Denis' | 'Standard';
type ModalTab = InstalledKeyboardLayout | 'Global';

interface CommandEntry {
  keys: string[];
  action: string;
  note?: string;
}

interface KeyboardCommandsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeLayout?: InstalledKeyboardLayout;
}

const LAYOUT_METADATA: Record<
  ModalTab,
  {
    label: string;
    subtitle: string;
    tipTitle: string;
    tipBody: string;
    commands: CommandEntry[];
  }
> = {
  Cedella: {
    label: 'Cedella',
    subtitle: 'Default layout with adjustable gaits, cruise control, and multi-tap announcements.',
    tipTitle: 'Cedella Controls & Turning Modes',
    tipBody:
      'Use Arrow Up/Down to travel and Arrow Left/Right to turn (or switch lanes on track arenas). Press Ctrl + Shift + 4 to cycle between 4-Direction, 8-Direction, and Full 360° turning modes for curved paths.',
    commands: [
      { keys: ['↑', '↓'], action: 'Move Forward / Reverse' },
      { keys: ['←', '→'], action: 'Turn (or Switch Lanes on Paths)' },
      { keys: ['W'], action: 'Cycle Adjustable Gait (Walk / Trot / Gallop)' },
      { keys: ['[', ']'], action: 'Decrease / Increase Cruise Speed' },
      { keys: ['O'], action: 'Interact / Confirm in Inventory' },
      { keys: ['X'], action: 'Back / Exit Inventory' },
      { keys: ['J'], action: 'Open / Close Inventory' },
      { keys: ['/'], action: 'Open / Close Poodle Selection' },
      { keys: ['I'], action: 'Inspect Nearby Wall / Obstacle' },
      { keys: ['A'], action: 'Position & Area Info (1x / 2x / 3x Tap)' },
      { keys: ['Shift', 'A'], action: 'Detailed Coordinates (Multi-Tap)' },
      { keys: ['R'], action: 'Describe Current Mount' },
      { keys: ['Ctrl'], action: 'Stop Active Speech Readout' },
    ],
  },
  'Arden Denis': {
    label: 'Arden Denis',
    subtitle: 'WASD + Arrow movement, Numpad emulated joystick (180°/sec smooth turn), Smart Gait, and Spatial Radar.',
    tipTitle: 'Numpad Emulated Joystick & Smart Gait',
    tipBody:
      'Hold Numpad 4 or 6 for smooth, continuous 180°/sec rotation (hold Shift with Numpad 4/6 for precision 45°/sec turning). Use Numpad 7, 8, 9, 1, 2, 3 for diagonal and straight non-snapping travel, and Shift + O for the In-Game Spatial Radar scan.',
    commands: [
      { keys: ['W', 'S'], action: 'Move Forward / Reverse (or ↑ / ↓)' },
      { keys: ['A', 'D'], action: 'Turn Left / Right (or ← / →)' },
      { keys: ['Num 8', 'Num 2'], action: 'Joystick Forward / Reverse' },
      { keys: ['Num 4', 'Num 6'], action: 'Smooth Continuous Rotation (180°/s)' },
      { keys: ['Shift', 'Num 4/6'], action: 'Precision Slow Rotation (45°/s)' },
      { keys: ['Num 7/9/1/3'], action: 'Diagonal Non-Snapping Movement' },
      { keys: ['I', 'K'], action: 'Increase / Decrease Smart-Gait Speed' },
      { keys: ['Shift', 'O'], action: 'Spatial Radar Scan (Exclusive)' },
      { keys: ['E', 'Enter'], action: 'Interact / Confirm in Inventory' },
      { keys: ['F'], action: 'Back / Exit Inventory' },
      { keys: ['/'], action: 'Open / Close Inventory' },
      { keys: ['M'], action: 'Open / Close Poodle Selection' },
      { keys: ['Q'], action: 'Inspect Nearby Wall / Obstacle' },
      { keys: ['U'], action: 'Position & Area Info (Multi-Tap)' },
      { keys: ['Shift', 'U'], action: 'Detailed Coordinates (Multi-Tap)' },
    ],
  },
  Standard: {
    label: 'Standard',
    subtitle: 'Streamlined classic keyboard layout with discrete arrow turning and direct interaction.',
    tipTitle: 'Standard Layout Overview',
    tipBody:
      'Designed for straightforward arrow-key play with J for Inventory, E or Enter to interact, and I to inspect nearby walls. Combine with Ctrl + Shift + 4 whenever you want 8-Direction or Full 360° curved-path turning.',
    commands: [
      { keys: ['↑', '↓'], action: 'Move Forward / Reverse' },
      { keys: ['←', '→'], action: 'Turn Left / Right (or Track Lanes)' },
      { keys: ['E', 'Enter'], action: 'Interact with World / Doors / Gates' },
      { keys: ['J'], action: 'Open / Close Inventory' },
      { keys: ['I'], action: 'Inspect Nearby Wall / Obstacle' },
      { keys: ['Space'], action: 'Jump / Running Jump' },
      { keys: ['S'], action: 'Bark (Hold for Repeated Bark)' },
      { keys: ['P'], action: 'Pet Poodle' },
      { keys: ['L'], action: 'Lean Forward' },
      { keys: ['C'], action: 'Grasp Collar' },
      { keys: ['T'], action: 'Toggle Rider / POV View Mode' },
    ],
  },
  Global: {
    label: 'Global & Menus',
    subtitle: 'Shared actions, audio announcements, accessibility toggles, and menu navigation active across all layouts.',
    tipTitle: 'Platform Compatibility (iPad, Mac, Android & TV)',
    tipBody:
      'Physical keyboards (Bluetooth or wired), Android TV remotes/D-Pads, and game controllers work seamlessly together. Release all keys cleanly when switching apps or opening menus; held inputs reset automatically.',
    commands: [
      { keys: ['Space'], action: 'Jump (Hold Movement for Running Jump)' },
      { keys: ['S'], action: 'Bark (Cedella & Standard)' },
      { keys: ['P'], action: 'Pet Poodle' },
      { keys: ['L'], action: 'Lean Forward (Head Stays Stable)' },
      { keys: ['C'], action: 'Grasp Collar' },
      { keys: ['H'], action: 'Show Love' },
      { keys: ['T'], action: 'Toggle View Mode (Rider / POV)' },
      { keys: ['Shift', 'R'], action: 'Describe Rider' },
      { keys: ['V'], action: 'Toggle Visual Descriptions' },
      { keys: ['3'], action: 'Read HUD Status Aloud' },
      { keys: ['4'], action: 'Toggle Imperial / Metric Units' },
      { keys: ['Ctrl', 'Shift', '4'], action: 'Cycle Turning Mode (4-Dir / 8-Dir / 360°)' },
      { keys: ['Shift', '1 / 2 / 3'], action: 'Toggle Bark / Jump / Running Jump Notifs' },
      { keys: ['Shift', '4'], action: 'Toggle Diagnostics Overlay' },
      { keys: ['Shift', '8'], action: 'Pause / Resume Game' },
      { keys: ['Shift', '0'], action: 'Toggle CST Clock (Chicago)' },
      { keys: ['Shift', 'M'], action: 'Announce System Status' },
      { keys: ['Shift', 'Z', 'Z'], action: 'Cycle Speech Engine (Internal / Local / Off)' },
      { keys: ['1 – 5'], action: 'Select Multiple-Choice Option' },
      { keys: ['↑ ↓ ← →'], action: 'Navigate Inventory, Storybook & Poodle Menus' },
    ],
  },
};

const TABS: ModalTab[] = ['Cedella', 'Arden Denis', 'Standard', 'Global'];

export const KeyboardCommandsModal: React.FC<KeyboardCommandsModalProps> = ({
  isOpen,
  onClose,
  activeLayout = 'Cedella',
}) => {
  const [selectedTab, setSelectedTab] = useState<ModalTab>(activeLayout);

  useEffect(() => {
    if (isOpen) {
      setSelectedTab(activeLayout);
    }
  }, [isOpen, activeLayout]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape, true);
    return () => window.removeEventListener('keydown', handleEscape, true);
  }, [isOpen, onClose]);

  const currentTabData = LAYOUT_METADATA[selectedTab];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          id="keyboard-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="keyboard-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.16 }}
            className="w-full max-w-3xl bg-[#18181b] border border-[#333] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[88vh]"
            id="keyboard-modal-container"
          >
            {/* Header */}
            <div
              className="p-5 border-b border-[#333] flex items-center justify-between bg-[#202024]"
              id="keyboard-modal-header"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Keyboard className="text-blue-400 w-6 h-6" />
                </div>
                <div>
                  <h2
                    id="keyboard-modal-title"
                    className="text-xl font-bold text-white leading-tight"
                  >
                    Keyboard Commands
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Active Layout:{' '}
                    <span className="text-emerald-400 font-semibold">{activeLayout}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Keyboard Commands"
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                id="keyboard-modal-close"
              >
                <X size={22} />
              </button>
            </div>

            {/* Layout Selector Tabs */}
            <div
              className="px-5 pt-4 pb-3 bg-[#1d1d21] border-b border-[#2e2e33] flex flex-wrap gap-2"
              role="tablist"
              aria-label="Installed Keyboard Layouts"
            >
              {TABS.map((tab) => {
                const isSelected = selectedTab === tab;
                const isCurrentActive = tab === activeLayout;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedTab(tab)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 border ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-400 shadow-md'
                        : 'bg-[#26262b] text-zinc-300 border-[#36363d] hover:bg-[#303038] hover:text-white'
                    }`}
                  >
                    {tab === 'Global' ? (
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                    ) : tab === 'Arden Denis' ? (
                      <Compass className="w-3.5 h-3.5" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{LAYOUT_METADATA[tab].label}</span>
                    {isCurrentActive && (
                      <span
                        className={`ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Command Grid Body */}
            <div
              className="p-5 overflow-y-auto custom-scrollbar flex-1"
              id="keyboard-modal-body"
              role="tabpanel"
            >
              <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
                {currentTabData.subtitle}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentTabData.commands.map((cmd, idx) => (
                  <div
                    key={`${selectedTab}-${idx}`}
                    className="flex items-center justify-between gap-3 p-3 bg-[#222227] rounded-xl border border-[#32323a] hover:border-blue-500/50 transition-colors group"
                  >
                    <span className="text-sm text-zinc-200 group-hover:text-white transition-colors">
                      {cmd.action}
                    </span>
                    <div className="flex flex-wrap justify-end gap-1 shrink-0">
                      {cmd.keys.map((key, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="px-2 py-1 bg-[#32323a] border-b-2 border-black rounded text-xs font-mono text-white min-w-[28px] text-center shadow-inner"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="mt-6 p-4 bg-blue-500/10 rounded-xl border border-blue-500/20 flex gap-3.5"
                id="keyboard-modal-tip"
              >
                <div className="p-2 bg-blue-500/20 rounded-lg self-start shrink-0">
                  <Info className="text-blue-400 w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-blue-400 font-bold text-xs uppercase tracking-wider mb-1">
                    {currentTabData.tipTitle}
                  </h4>
                  <p className="text-zinc-300 text-sm leading-relaxed">
                    {currentTabData.tipBody}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              className="px-5 py-4 bg-[#202024] border-t border-[#333] flex items-center justify-between"
              id="keyboard-modal-footer"
            >
              <span className="text-xs text-zinc-500">
                Press <kbd className="px-1.5 py-0.5 bg-[#2e2e36] rounded text-zinc-300 font-mono">Esc</kbd> to close
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all transform active:scale-95 shadow-lg text-sm"
                id="keyboard-modal-close-btn"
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
