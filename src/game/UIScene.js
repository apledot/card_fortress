import Phaser from 'phaser';

// UI is handled by React overlay — this scene is intentionally empty.
export default class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' });
  }

  create() {}
}
