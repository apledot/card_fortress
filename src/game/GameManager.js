import { cards } from '../data/cards.js';
import { heroes } from '../data/heroes.js';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default class GameManager {
  constructor() {
    this.listeners = new Map();

    const hero = heroes[0];
    this.heroMaxHp = hero.hp;
    this.heroHp = hero.hp;
    this.attackDamage = hero.attackDamage;

    this.castleMaxHp = 1000;
    this.castleHp = 1000;
    this.castleShielded = false;

    this.mana = 5;
    this.maxMana = 10;

    this.wave = 0;
    this.maxWaves = 10;
    this.gold = 0;
    this.timer = 0;
    this.paused = false;
    this.battleOver = false;
    this.result = null; // 'win' | 'lose'

    // Card state
    const fullDeck = shuffle([...cards]);
    this.deck = fullDeck.slice(5);
    this.hand = fullDeck.slice(0, 5);
    this.discard = [];
  }

  // --- Card actions ---

  playCard(handIndex) {
    if (this.battleOver || this.paused) return null;
    const card = this.hand[handIndex];
    if (!card) return null;
    if (this.mana < card.cost) return null;

    this.mana -= card.cost;
    this.hand.splice(handIndex, 1);
    this.discard.push(card);
    this.drawCard();
    this.emit('state');
    return card;
  }

  drawCard() {
    if (this.deck.length === 0 && this.discard.length > 0) {
      this.deck = shuffle(this.discard);
      this.discard = [];
    }
    if (this.deck.length > 0) {
      this.hand.push(this.deck.pop());
    }
  }

  addMana(amount) {
    this.mana = Math.min(this.maxMana, this.mana + amount);
    this.emit('state');
  }

  // --- Damage / Heal ---

  damageCastle(amount) {
    if (this.battleOver) return;
    const actual = this.castleShielded ? Math.floor(amount * 0.5) : amount;
    this.castleHp = Math.max(0, this.castleHp - actual);
    this.emit('state');
    if (this.castleHp <= 0) this.endBattle('lose');
  }

  damageHero(amount) {
    if (this.battleOver) return;
    this.heroHp = Math.max(0, this.heroHp - amount);
    this.emit('state');
  }

  healHero(amount) {
    this.heroHp = Math.min(this.heroMaxHp, this.heroHp + amount);
    this.emit('state');
  }

  // --- Wave ---

  nextWave() {
    this.wave++;
    this.emit('state');
    this.emit('wave-start', this.wave);
  }

  allWavesCleared() {
    return this.wave >= this.maxWaves;
  }

  endBattle(result) {
    if (this.battleOver) return;
    this.battleOver = true;
    this.result = result;
    this.emit('state');
    this.emit('battle-end', result);
  }

  // --- Shield ---

  activateShield(durationMs) {
    this.castleShielded = true;
    this.emit('state');
    setTimeout(() => {
      this.castleShielded = false;
      this.emit('state');
    }, durationMs);
  }

  // --- Events ---

  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(fn);
    return () => this.off(event, fn);
  }

  off(event, fn) {
    this.listeners.get(event)?.delete(fn);
  }

  emit(event, payload) {
    this.listeners.get(event)?.forEach((fn) => fn(payload));
  }

  getSnapshot() {
    return {
      heroHp: this.heroHp,
      heroMaxHp: this.heroMaxHp,
      castleHp: this.castleHp,
      castleMaxHp: this.castleMaxHp,
      castleShielded: this.castleShielded,
      mana: this.mana,
      maxMana: this.maxMana,
      wave: this.wave,
      maxWaves: this.maxWaves,
      timer: this.timer,
      hand: this.hand,
      deckCount: this.deck.length,
      discardCount: this.discard.length,
      paused: this.paused,
      battleOver: this.battleOver,
      result: this.result,
    };
  }
}
