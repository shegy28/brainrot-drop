// The main play scene: the jar, dropping, merging, scoring and the fail line.
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    this.matter.world.resume();
    this.matter.world.engine.positionIterations = 10;
    this.matter.world.engine.velocityIterations = 8;

    drawBackground(this);
    this.drawJar();
    this.buildWalls();
  }

  drawJar() {
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.05);
    g.fillRect(JAR.left, JAR.top, JAR.right - JAR.left, JAR.floor - JAR.top);
    g.lineStyle(6, 0xffffff, 0.35);
    g.beginPath();
    g.moveTo(JAR.left - 3, JAR.top);
    g.lineTo(JAR.left - 3, JAR.floor + 3);
    g.lineTo(JAR.right + 3, JAR.floor + 3);
    g.lineTo(JAR.right + 3, JAR.top);
    g.strokePath();
  }

  buildWalls() {
    const opts = { isStatic: true, friction: 0.05, label: 'wall' };
    const wallH = JAR.floor + 400;
    const wallY = JAR.floor - wallH / 2;
    this.matter.add.rectangle(JAR.left - 10, wallY, 20, wallH, opts);
    this.matter.add.rectangle(JAR.right + 10, wallY, 20, wallH, opts);
    this.matter.add.rectangle(W / 2, JAR.floor + 10, W, 20, opts);
  }

  update(time, delta) {
  }
}
