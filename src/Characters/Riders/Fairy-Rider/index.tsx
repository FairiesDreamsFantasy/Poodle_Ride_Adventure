/** Fairy Rider Entry */
import { RiderCharacter } from '@/src/types';

export * from '@/src/Characters/Riders/Fairy-Rider/Animations';
export * from '@/src/Characters/Riders/Fairy-Rider/Description';
export * from '@/src/Characters/Riders/Fairy-Rider/POV';

export const FAIRY_RIDER: RiderCharacter = {
  id: 'fairy-rider',
  name: 'Fairy-Rider',
  skinColor: '#3b2219',
  ethnicity: 'Black person',
  gender: 'male',
  hair: 'black hair',
  outfit: 'blue onesie',
  shoes: 'black shoes',
  height: '5 feet and 4 inches',
  heritage: 'Rastafarian',
  category: 'primary',
  isBabylonFree: true,
  povSpec: {
    id: 'fairy-rider',
    name: 'Fairy-Rider',
    cameraHeightOffset: 64,
    eyeLevelOffset: 3.2,
    fieldOfView: 95,
    handsSkinColor: '#3b2219',
    handsSkinShadow: '#2a1811',
    sleevesColor: '#0000ff',
    sleevesShadow: '#00008b',
    sleevePattern: 'vertical_lines',
    accentColor: '#00008b',
    hairColor: '#000000',
    outfitBaseColor: '#0000ff',
    shoeColor: '#000000',
    heightInches: 64,
    isCompactRider: false
  }
};
