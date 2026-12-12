/**
 * Rider Disambiguation System
 */
export enum RiderClass {
  FAIRY = 'FAIRY',
  HUMAN = 'HUMAN'
}

export const RIDER_REGISTRY: Record<string, RiderClass> = {
  'Fairy-Rider': RiderClass.FAIRY,
  'Mary': RiderClass.HUMAN,
  'Edward': RiderClass.HUMAN,
  'George Blake': RiderClass.HUMAN,
  'George': RiderClass.HUMAN,
  'Angela Blake': RiderClass.HUMAN,
  'Angela': RiderClass.HUMAN,
  'Sean White': RiderClass.HUMAN,
  'Sean': RiderClass.HUMAN,
  'Shannon White': RiderClass.HUMAN,
  'Shannon': RiderClass.HUMAN,
  'Femmy': RiderClass.HUMAN,
  'Philip': RiderClass.HUMAN,
  'Priscilla': RiderClass.HUMAN
};

export function disambiguateRider(name: string): RiderClass | null {
  return RIDER_REGISTRY[name] || null;
}
