export * from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer/Movement/Walk/Slow';
export * from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer/Movement/Walk/VerySlow';
import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';

export function playPoodleWalk(ctx: AudioContext, sfxConnector: (node: AudioNode, hasReverb: boolean) => void, surfaceType: SynthSurfaceType, hasReverb: boolean) {
  // Stub for Abigail Walk
}
