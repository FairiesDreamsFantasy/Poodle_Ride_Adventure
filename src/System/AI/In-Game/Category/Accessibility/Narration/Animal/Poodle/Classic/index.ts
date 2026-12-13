import { CLASSIC_WHITE_POODLE_MOUNT_PROFILE, compileClassicWhitePoodleNarration } from './ClassicWhitePoodle';
import { OLGA_OLIVIA_MOUNT_PROFILE, compileOlgaOliviaNarration } from './OlgaOlivia';

export {
  CLASSIC_WHITE_POODLE_MOUNT_PROFILE,
  compileClassicWhitePoodleNarration,
  OLGA_OLIVIA_MOUNT_PROFILE,
  compileOlgaOliviaNarration,
};

export function compileClassicPoodleNarration(animalName: string): string | null {
  const normalized = (animalName || '').toLowerCase().trim();
  if (normalized === 'white poodle' || normalized === 'classic white poodle' || normalized === 'white_poodle') {
    return compileClassicWhitePoodleNarration();
  }
  if (normalized === 'olga-olivia' || normalized === 'olga_olivia' || normalized.includes('olga') || normalized.includes('olivia')) {
    return compileOlgaOliviaNarration();
  }
  return null;
}
