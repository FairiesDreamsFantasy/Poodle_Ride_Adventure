/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { POODLE_CORE, GAME_CORE_FEATURES } from '../../../../Characters/Poodles/Abigay_Rose_Kone';

export const LandingPageContent: React.FC = () => {
  const evolvedHighlights = [
    'Diverse Rider Selection: Choose Fairy-Rider or any of the 7 Babylon-Free riders adopted from Opossum Ride Adventure (Mary, Edward, George Blake, Angela Blake, Sean White, Shannon White, and Femmy), plus Uncategorized options.',
    'Expandable Crafted & Classic Poodles: Ride Abigay Rose Kone, Anninne-Amelia Rose Julisus, Dymond Daisy Qin-Reynolds, Abigail Marigold Kenyatta, or the Classic White Poodle.',
    'Calibrated Rider POV & 3-D Views: Every rider renders calibrated sleeves and hands in 1st-person POV alongside 2-D and 3-D Rider Views — press T anytime to toggle between Rider View and POV View.',
    'Screen-Reader First & Keyboard Accessibility: Press r during gameplay to hear your mount description, or Shift + R to hear your active rider profile.',
    POODLE_CORE.mechanics.screenReaderFirst,
    GAME_CORE_FEATURES.controls.barkS,
    GAME_CORE_FEATURES.controls.loveH,
    GAME_CORE_FEATURES.physics.runningJump,
    POODLE_CORE.environment.checkedFlooring,
    POODLE_CORE.environment.grandTapestry,
    POODLE_CORE.environment.gardenAndFoyer,
    POODLE_CORE.environment.nightSky,
  ];

  return (
    <div className="space-y-8 text-stone-300 leading-relaxed text-lg" id="landing-content">
      <section className="space-y-4">
        <h2 className="text-3xl font-bold text-pink-500 uppercase italic tracking-tighter">
          Evolved Adventure Highlights
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-medium">
          {evolvedHighlights.map((highlight, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 bg-stone-900/50 p-3 rounded-xl border border-white/5"
            >
              <span className="text-pink-500">◆</span>
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-pink-400 uppercase italic">
          Rider&apos;s Perspective &amp; Poodle Registry
        </h2>
        <div className="bg-stone-900/50 p-4 rounded-xl border border-white/5 text-stone-300 space-y-2">
          <p>
            Select your preferred rider before saddling up on an expandable roster of Crafted
            Poodles registered under <span className="font-mono text-pink-300">Poodles/Crafted/</span>{' '}
            or the Classic White Poodle. From high atop your companion, you can toggle freely
            between Rider View and calibrated 1st-person POV using the{' '}
            <span className="font-mono text-pink-300">T</span> key.
          </p>
          <p>
            During gameplay, press <span className="font-mono text-pink-300">r</span> for a full
            mount profile, <span className="font-mono text-pink-300">Shift+R</span> for your active
            rider&apos;s description, or open the in-game Poodle Selection Menu anytime to switch
            companions on demand.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-pink-400 uppercase italic">
          Environmental Immersion
        </h2>
        <div className="bg-stone-900/50 p-4 rounded-xl border border-white/5 text-stone-300 space-y-2">
          <p>
            Explore Rasta-Manor starting from Level 0&apos;s pink-and-white checked foyer, the Sky
            Ramp, the Cellar Ramp, and expansive rooms and garden spaces with surface-aware 64-bit
            acoustics and echoes.
          </p>
          <p>
            At night, the sky transforms into an Ultra Black starlit canvas illuminated by a
            glowing moon while gentle glow lighting adapts cleanly to the time of day.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-pink-400 uppercase italic">
          Developer&apos;s Note
        </h2>
        <div className="bg-stone-900/50 p-4 rounded-xl border border-white/5 italic text-stone-300 space-y-2">
          <p>&quot;{POODLE_CORE.developerComments.dream}&quot;</p>
          <p>
            &quot;Poodle Ride Adventure continues to evolve as a Babylon-Free, scientifically
            crafted riding experience welcoming a diverse cast of riders and poodles.&quot;
          </p>
          <p className="text-right text-pink-500 font-bold">
            — Fairy-Rider (Core Developer &amp; Artist)
          </p>
        </div>
      </section>

      <div className="mt-8 p-6 bg-stone-900/50 rounded-xl border border-white/5 text-stone-400 text-sm space-y-3">
        <p className="font-bold text-stone-300">Licensing Information:</p>
        <p>
          This work is licensed under a{' '}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-pink-500 hover:underline"
          >
            Creative Commons Attribution-ShareAlike 4.0 International License
          </a>
          .
        </p>
        <p>
          The source code is licensed under the{' '}
          <a
            href="https://www.gnu.org/licenses/gpl-3.0.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-pink-500 hover:underline"
          >
            GNU General Public License v3.0
          </a>
          .
        </p>
      </div>
    </div>
  );
};
