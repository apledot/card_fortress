import { monsters } from '../data/monsters.js';

export default class WaveSystem {
  constructor(manager) {
    this.manager = manager;
    this.normals = monsters.filter((m) => m.tier === 'normal');
    this.bosses = monsters.filter((m) => m.tier === 'boss');
    this.waveActive = false;
    this.monstersRemaining = 0;
    this.spawnTimer = null;
  }

  isBossWave(wave) {
    return wave % 5 === 0;
  }

  getWaveConfig(wave) {
    const isBoss = this.isBossWave(wave);
    if (isBoss) {
      return { count: 1, isBoss: true, hpScale: 1 + (wave - 1) * 0.15 };
    }
    const count = 3 + Math.floor(wave * 0.5);
    return { count, isBoss: false, hpScale: 1 + (wave - 1) * 0.1 };
  }

  getMonsterDef(isBoss, hpScale) {
    const pool = isBoss ? this.bosses : this.normals;
    const base = pool[Math.floor(Math.random() * pool.length)];
    return {
      ...base,
      hp: Math.floor(base.hp * hpScale),
      maxHp: Math.floor(base.hp * hpScale),
    };
  }

  startWave(scene, wave, castleY) {
    const config = this.getWaveConfig(wave);
    this.waveActive = true;
    this.monstersRemaining = config.count;
    let spawned = 0;

    const doSpawn = () => {
      if (spawned >= config.count || this.manager.battleOver) {
        return;
      }
      const def = this.getMonsterDef(config.isBoss, config.hpScale);
      scene.spawnMonster(def, castleY);
      spawned++;
      if (spawned < config.count) {
        this.spawnTimer = scene.time.delayedCall(3000, doSpawn);
      }
    };

    doSpawn();
  }

  monsterKilled() {
    this.monstersRemaining--;
  }

  isWaveClear(activeMonsters) {
    return this.waveActive && activeMonsters === 0 && this.monstersRemaining <= 0;
  }

  destroy() {
    if (this.spawnTimer) {
      this.spawnTimer.remove(false);
      this.spawnTimer = null;
    }
  }
}
