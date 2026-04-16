/**
 * Executes card effects in the Phaser scene.
 */
export default class CardSystem {
  constructor(scene, manager) {
    this.scene = scene;
    this.manager = manager;
  }

  execute(card) {
    switch (card.effect) {
      case 'fireball':
        return this.fireball();
      case 'shield':
        return this.shield();
      case 'heal':
        return this.heal();
      case 'blizzard':
        return this.blizzard();
      case 'reaper':
        return this.reaper();
      default:
        return false;
    }
  }

  fireball() {
    const target = this.scene.getNearestMonster();
    if (!target) return false;
    this.scene.dealDamageToMonster(target, 150);
    this.scene.showFireballEffect(target);
    return true;
  }

  shield() {
    this.manager.activateShield(5000);
    this.scene.showShieldEffect();
    return true;
  }

  heal() {
    this.manager.healHero(200);
    this.scene.showHealEffect();
    return true;
  }

  blizzard() {
    this.scene.freezeAllMonsters(3000);
    this.scene.showBlizzardEffect();
    return true;
  }

  reaper() {
    const killed = this.scene.reapLowHpMonsters(0.3);
    if (killed > 0) {
      this.scene.showReaperEffect();
    }
    return true;
  }
}
