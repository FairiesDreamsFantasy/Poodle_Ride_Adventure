import { compileCraftedPoodleNarration } from './Crafted';
import { compileClassicPoodleNarration } from './Classic';

export * from './Crafted';
export * from './Classic';

export function compilePoodleMountNarration(animalName: string): string | null {
  return compileCraftedPoodleNarration(animalName) ?? compileClassicPoodleNarration(animalName);
}
