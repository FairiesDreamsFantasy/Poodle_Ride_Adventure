/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export const FUTURISTIC_FRENZY_CONSTANTS = {
  NAME: "Futuristic Frenzy",
  WIDTH: 200,
  HEIGHT: 250,
  PLACEMENT: {
    X_MIN: 800,
    X_MAX: 1000,
    Y_MIN: 350,
    Y_MAX: 600,
  },
  DOOR: {
    WIDTH: 20,
    HEIGHT: 18,
    EXTERIOR: {
      X: 800,
      Y_MIN: 465,
      Y_MAX: 485
    },
    INTERIOR: {
      X: 1,
      Y_MIN: 105,
      Y_MAX: 125
    }
  },
  COMPUTER_LAB: {
    WIDTH: 100,
    HEIGHT: 50,
    X_MIN: 100,
    X_MAX: 200,
    Y_MIN: 200,
    Y_MAX: 250
  },
  DESCRIPTIONS: {
    WALLS: {
      INTERIOR: "The walls are futuristic with paintings of city buildings in the future under a bright blue sky. Each building has a green roof to help combat climate change and heat island effects. This is a sustainable, 'Babylon-Free' city.",
      EXTERIOR: "The exterior walls are designed as a futuristic city from a fictional world.",
    },
    FLOOR: "The floor is solid ceramic with a checked black and white design.",
    LIGHTING: "The ceiling provides high-quality futuristic lighting with a gentle glow.",
    WINDOWS: "Grated windows are placed 10 feet high, allowing a view of the futuristic landscape."
  }
};
