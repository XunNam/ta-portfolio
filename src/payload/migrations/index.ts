import * as migration_20261228_114111_initial from './20261228_114111_initial';

export const migrations = [
  {
    up: migration_20261228_114111_initial.up,
    down: migration_20261228_114111_initial.down,
    name: '20261228_114111_initial'
  },
];
