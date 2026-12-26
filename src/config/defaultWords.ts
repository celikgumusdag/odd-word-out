import type { WordPair } from '../domain/WordPair';

const PAIRS: ReadonlyArray<readonly [correct: string, incorrect: string]> = [
  ['Banana', 'Apple'],
  ['Coffee', 'Tea'],
  ['Beach', 'Desert'],
  ['Cat', 'Dog'],
  ['Pizza', 'Burger'],
  ['Guitar', 'Violin'],
  ['Train', 'Tram'],
  ['Moon', 'Sun'],
  ['Doctor', 'Nurse'],
  ['Library', 'Bookshop'],
  ['Shark', 'Dolphin'],
  ['Soccer', 'Rugby'],
  ['Pancake', 'Waffle'],
  ['Airplane', 'Helicopter'],
  ['Ice cream', 'Frozen yogurt'],
  ['Castle', 'Palace'],
  ['Bicycle', 'Scooter'],
  ['Lion', 'Tiger'],
  ['Movie theater', 'Theater'],
  ['Snow', 'Rain'],
  ['Fork', 'Spoon'],
  ['Pirate', 'Viking'],
  ['Vampire', 'Zombie'],
  ['Lemon', 'Lime'],
  ['Sofa', 'Bed'],
  ['Camping', 'Picnic'],
  ['Butterfly', 'Moth'],
  ['Wedding', 'Birthday party'],
  ['Piano', 'Organ'],
  ['Subway', 'Bus'],
];

/** A fresh copy of the built-in word bank. */
export function defaultWords(): WordPair[] {
  return PAIRS.map(([correct, incorrect]) => ({ correct, incorrect }));
}
