import Phaser from 'phaser';
import GameManager from './GameManager.js';
import WaveSystem from './WaveSystem.js';
import CardSystem from './CardSystem.js';

const W = 390;
const H = 844;
const CASTLE_Y = Math.floor(H * 0.65);
const HERO_Y = CASTLE_Y - 30;
const SPAWN_MIN_X = 40;
const SPAWN_MAX_X = 350;
const SPAWN_Y = -30;

export default class BattleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BattleScene' });
  }

  create() {
    this.manager = new GameManager();
    this.waveSystem = new WaveSystem(this.manager);
    this.cardSystem = new CardSystem(this, this.manager);
    this.monsters = [];
    this.attackLines = [];

    // Background
    this.cameras.main.setBackgroundColor('#1a0d2e');

    // Castle wall
    this.castleWall = this.add.rectangle(W / 2, CASTLE_Y, W, 16, 0x555577);
    this.castleWall.setStrokeStyle(2, 0x8888aa);

    // Castle bricks below wall
    for (let i = 0; i < 8; i++) {
      const bx = 24 + i * 48;
      this.add.rectangle(bx, CASTLE_Y + 20, 40, 20, 0x44445e).setStrokeStyle(1, 0x555577);
    }

    // Hero placeholder (blue rectangle)
    this.hero = this.add.rectangle(W / 2, HERO_Y, 28, 40, 0x4488ff);
    this.hero.setStrokeStyle(2, 0x66aaff);

    // Hero "sword" indicator
    this.add.rectangle(W / 2 + 18, HERO_Y - 8, 4, 20, 0xccccff).setAngle(-30);

    // Ground area below castle
    this.add.rectangle(W / 2, CASTLE_Y + 80, W, 120, 0x111128, 0.5);

    // Attack line graphics
    this.attackGfx = this.add.graphics();

    // Timer: auto-attack every 1.5s
    this.autoAttackTimer = this.time.addEvent({
      delay: 1500,
      callback: this.autoAttack,
      callbackScope: this,
      loop: true,
    });

    // Timer: mana regen every 1s
    this.manaTimer = this.time.addEvent({
      delay: 1000,
      callback: () => this.manager.addMana(1),
      callbackScope: this,
      loop: true,
    });

    // Timer: battle clock
    this.clockTimer = this.time.addEvent({
      delay: 1000,
      callback: () => {
        if (!this.manager.battleOver && !this.manager.paused) {
          this.manager.timer++;
          this.manager.emit('state');
        }
      },
      callbackScope: this,
      loop: true,
    });

    // Store manager reference in registry for React access
    this.registry.set('gameManager', this.manager);
    this.game.events.emit('battle-ready', this.manager);

    // Start first wave after short delay
    this.time.delayedCall(1500, () => {
      this.manager.nextWave();
      this.waveSystem.startWave(this, this.manager.wave, CASTLE_Y);
    });
  }

  update(time, delta) {
    if (this.manager.battleOver || this.manager.paused) return;

    const dt = delta / 1000;

    // Move monsters
    for (let i = this.monsters.length - 1; i >= 0; i--) {
      const m = this.monsters[i];
      if (m.frozen) continue;
      if (m.dead) continue;

      m.sprite.y += m.def.speed * dt;

      // Update HP bar position
      m.hpBarBg.setPosition(m.sprite.x, m.sprite.y - m.def.radius - 8);
      m.hpBar.setPosition(
        m.sprite.x - 15 + (30 * m.hp) / m.def.maxHp / 2,
        m.sprite.y - m.def.radius - 8
      );
      m.hpBar.setDisplaySize(30 * (m.hp / m.def.maxHp), 4);

      // Monster reached castle
      if (m.sprite.y >= CASTLE_Y - 10) {
        this.manager.damageCastle(m.def.damage);
        this.killMonster(i, false);
      }
    }

    // Check wave clear
    const alive = this.monsters.filter((m) => !m.dead).length;
    if (this.waveSystem.isWaveClear(alive)) {
      this.waveSystem.waveActive = false;
      if (this.manager.allWavesCleared()) {
        this.manager.endBattle('win');
      } else {
        this.time.delayedCall(2000, () => {
          if (!this.manager.battleOver) {
            this.manager.nextWave();
            this.waveSystem.startWave(this, this.manager.wave, CASTLE_Y);
          }
        });
      }
    }
  }

  // --- Monster management ---

  spawnMonster(def, castleY) {
    const x = Phaser.Math.Between(SPAWN_MIN_X, SPAWN_MAX_X);
    const sprite = this.add.circle(x, SPAWN_Y, def.radius,
      Phaser.Display.Color.HexStringToColor(def.color).color
    );
    sprite.setStrokeStyle(2, 0xffffff, 0.3);

    // HP bar background
    const hpBarBg = this.add.rectangle(x, SPAWN_Y - def.radius - 8, 30, 4, 0x333333);
    // HP bar foreground
    const hpBar = this.add.rectangle(x, SPAWN_Y - def.radius - 8, 30, 4, 0x44ff44);

    const monster = {
      sprite,
      def,
      hp: def.maxHp,
      hpBarBg,
      hpBar,
      frozen: false,
      dead: false,
    };

    this.monsters.push(monster);
    return monster;
  }

  killMonster(index, countKill = true) {
    const m = this.monsters[index];
    if (!m || m.dead) return;
    m.dead = true;

    if (countKill) {
      this.waveSystem.monsterKilled();
      this.manager.gold += 5;
    } else {
      this.waveSystem.monsterKilled();
    }

    // Death flash
    this.tweens.add({
      targets: [m.sprite, m.hpBar, m.hpBarBg],
      alpha: 0,
      scale: 1.5,
      duration: 200,
      onComplete: () => {
        m.sprite.destroy();
        m.hpBar.destroy();
        m.hpBarBg.destroy();
      },
    });

    // Clean up array
    this.time.delayedCall(250, () => {
      const idx = this.monsters.indexOf(m);
      if (idx !== -1) this.monsters.splice(idx, 1);
    });
  }

  getNearestMonster() {
    let nearest = null;
    let minDist = Infinity;
    for (const m of this.monsters) {
      if (m.dead || m.hp <= 0) continue;
      const dist = Phaser.Math.Distance.Between(W / 2, HERO_Y, m.sprite.x, m.sprite.y);
      if (dist < minDist) {
        minDist = dist;
        nearest = m;
      }
    }
    return nearest;
  }

  dealDamageToMonster(monster, damage) {
    if (monster.dead) return;
    monster.hp -= damage;

    // Flash white
    const origColor = Phaser.Display.Color.HexStringToColor(monster.def.color).color;
    monster.sprite.setFillStyle(0xffffff);
    this.time.delayedCall(100, () => {
      if (!monster.dead) monster.sprite.setFillStyle(origColor);
    });

    if (monster.hp <= 0) {
      const idx = this.monsters.indexOf(monster);
      if (idx !== -1) this.killMonster(idx, true);
    }
  }

  // --- Auto attack ---

  autoAttack() {
    if (this.manager.battleOver || this.manager.paused) return;
    const target = this.getNearestMonster();
    if (!target) return;

    this.dealDamageToMonster(target, this.manager.attackDamage);
    this.showAttackLine(target);
  }

  showAttackLine(target) {
    const gfx = this.attackGfx;
    gfx.lineStyle(2, 0xffff88, 0.8);
    gfx.beginPath();
    gfx.moveTo(W / 2, HERO_Y);
    gfx.lineTo(target.sprite.x, target.sprite.y);
    gfx.strokePath();

    this.time.delayedCall(150, () => {
      gfx.clear();
    });
  }

  // --- Card effects ---

  playCardFromUI(handIndex) {
    const card = this.manager.playCard(handIndex);
    if (!card) return false;
    this.cardSystem.execute(card);
    return true;
  }

  showFireballEffect(target) {
    if (!target || target.dead) return;
    const circle = this.add.circle(target.sprite.x, target.sprite.y, 30, 0xff6600, 0.6);
    this.tweens.add({
      targets: circle,
      scale: 2,
      alpha: 0,
      duration: 400,
      onComplete: () => circle.destroy(),
    });
  }

  showShieldEffect() {
    const shield = this.add.rectangle(W / 2, CASTLE_Y, W, 20, 0x4488ff, 0.3);
    shield.setStrokeStyle(2, 0x66aaff, 0.6);
    this.tweens.add({
      targets: shield,
      alpha: 0,
      duration: 5000,
      onComplete: () => shield.destroy(),
    });
  }

  showHealEffect() {
    const glow = this.add.circle(W / 2, HERO_Y, 30, 0x44ff44, 0.4);
    this.tweens.add({
      targets: glow,
      scale: 2,
      alpha: 0,
      duration: 600,
      onComplete: () => glow.destroy(),
    });
  }

  showBlizzardEffect() {
    for (let i = 0; i < 20; i++) {
      const x = Phaser.Math.Between(20, W - 20);
      const y = Phaser.Math.Between(0, CASTLE_Y);
      const flake = this.add.circle(x, y, 3, 0xaaddff, 0.7);
      this.tweens.add({
        targets: flake,
        y: y + 60,
        alpha: 0,
        duration: Phaser.Math.Between(800, 1500),
        delay: Phaser.Math.Between(0, 300),
        onComplete: () => flake.destroy(),
      });
    }
  }

  showReaperEffect() {
    const skull = this.add.text(W / 2, H * 0.35, '💀', { fontSize: '48px' }).setOrigin(0.5);
    this.tweens.add({
      targets: skull,
      scale: 2,
      alpha: 0,
      duration: 800,
      onComplete: () => skull.destroy(),
    });
  }

  freezeAllMonsters(durationMs) {
    for (const m of this.monsters) {
      if (m.dead) continue;
      m.frozen = true;
      m.sprite.setAlpha(0.5);
      const origColor = Phaser.Display.Color.HexStringToColor(m.def.color).color;
      m.sprite.setFillStyle(0x88ccff);

      this.time.delayedCall(durationMs, () => {
        if (!m.dead) {
          m.frozen = false;
          m.sprite.setAlpha(1);
          m.sprite.setFillStyle(origColor);
        }
      });
    }
  }

  reapLowHpMonsters(threshold) {
    let killed = 0;
    for (let i = this.monsters.length - 1; i >= 0; i--) {
      const m = this.monsters[i];
      if (m.dead) continue;
      if (m.hp / m.def.maxHp <= threshold) {
        this.killMonster(i, true);
        killed++;
      }
    }
    return killed;
  }

  // --- Pause / Resume ---

  pauseBattle() {
    this.manager.paused = true;
    this.scene.pause();
    this.manager.emit('state');
  }

  resumeBattle() {
    this.manager.paused = false;
    this.scene.resume();
    this.manager.emit('state');
  }

  // --- Cleanup ---

  shutdown() {
    this.waveSystem.destroy();
    this.autoAttackTimer?.remove(false);
    this.manaTimer?.remove(false);
    this.clockTimer?.remove(false);
  }
}
