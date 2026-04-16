import { heroes } from '../data/heroes.js';

export default class HeroSystem {
  constructor() {
    this.defs = heroes;
  }

  getDefault() {
    return this.defs[0] ?? null;
  }

  getById(id) {
    return this.defs.find((h) => h.id === id) ?? null;
  }
}
