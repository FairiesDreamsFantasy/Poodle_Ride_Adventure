import {
  ELEGANT_BARK_CLASSIC,
  playElegantBark,
} from '@/src/Characters/Poodles/Classic/White_Poodle/Sounds/Synthesizer/Elegant_Bark';

export const ClassicWhitePoodleSoundsRegistry = {
  barkLabel: ELEGANT_BARK_CLASSIC,
  defaultBarkType: 'Classic_A' as const,
  disallowsBowDefault: true,
  playElegantBark,
};
