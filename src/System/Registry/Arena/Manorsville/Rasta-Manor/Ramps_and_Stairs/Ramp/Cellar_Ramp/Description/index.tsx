import { CELLAR_DESCRIPTIONS } from '../../../../../../../../../Description_List/C/Cellar';
import { FOYER_DESCRIPTIONS } from '../../../../../../../../../Description_List/F/Foyer';
import { CellarRampDimensions } from './Dimensions';

export const CellarRampDescription = {
  id: 'Cellar_Ramp',
  name: 'Cellar Ramp (Deepened 50ft Tarcist)',
  text: CELLAR_DESCRIPTIONS.RAMP,
  foyerEntranceText: FOYER_DESCRIPTIONS.CELLAR_RAMP,
  exteriorMirrorText: FOYER_DESCRIPTIONS.CELLAR_RAMP_EXTERIOR_MIRROR,
  dimensions: CellarRampDimensions,
};

export default CellarRampDescription;
