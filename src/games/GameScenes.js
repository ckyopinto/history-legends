import Phaser from 'phaser';


const WORLD_W = 2400;
const WORLD_H = 1700;
const FONT = 'Georgia, serif';


function text(scene, x, y, value, size = 14, color = '#ffe6ae', origin = 0.5) {
  return scene.add.text(x, y, value, {
    fontFamily: FONT,
    fontSize: `${size}px`,
    color,
    align: 'center',
    stroke: '#30200f',
    strokeThickness: 3,
  }).setOrigin(origin).setDepth(8);
}


function makePlayer(scene, x, y) {
  const shadow = scene.add.ellipse(0, 13, 32, 13, 0x3c2412, 0.32);
  const body = scene.add.circle(0, 2, 13, 0x216b72, 1).setStrokeStyle(2, 0xe7c16c);
  const head = scene.add.circle(0, -12, 8, 0xdca66d, 1).setStrokeStyle(1, 0x583719);
  const hat = scene.add.rectangle(0, -19, 22, 5, 0xe1b85d, 1);
  const scarf = scene.add.triangle(9, -5, 0, 0, 13, 3, 1, 8, 0xd5933f, 1);
  const player = scene.add.container(x, y, [shadow, body, head, hat, scarf]).setDepth(20);
  player.setSize(28, 38);
  player.bodyVisual = body;
  return player;
}


function addWorldObject(scene, controller, spec) {
  const zone = scene.add.zone(spec.x, spec.y, spec.w || 90, spec.h || 90).setInteractive({ useHandCursor: true });
  zone.on('pointerdown', (_pointer, _x, _y, event) => {
    event?.stopPropagation?.();
    controller.selectObject(spec);
  });
  zone.on('pointerover', () => scene.tweens.add({ targets: zone, scaleX: 1.03, scaleY: 1.03, duration: 100 }));
  zone.on('pointerout', () => scene.tweens.add({ targets: zone, scaleX: 1, scaleY: 1, duration: 100 }));
  return zone;
}


class BasePlayScene extends Phaser.Scene {
  init(data) {
    this.controller = data.controller;
  }


  createPlayer(x, y) {
    this.player = makePlayer(this, x, y);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,SPACE,ESC');
    this.keys.E.on('down', () => this.controller?.activateSelected?.());
    this.keys.SPACE.on('down', () => this.controller?.activateSelected?.());
    this.keys.ESC.on('down', () => this.controller?.clearSelection?.());
    this.moveTarget = null;
    this.walkPhase = 0;
  }


  updatePlayer(time, delta, bounds) {
    if (!this.player || this.controller.uiBlocked) return;
    const dt = Math.min(delta, 40) / 1000;
    let dx = 0;
    let dy = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) dx -= 1;
    if (this.cursors.right.isDown || this.keys.D.isDown) dx += 1;
    if (this.cursors.up.isDown || this.keys.W.isDown) dy -= 1;
    if (this.cursors.down.isDown || this.keys.S.isDown) dy += 1;
    const joy = this.controller.joystick || { x: 0, y: 0 };
    if (Math.abs(joy.x) > 0.08 || Math.abs(joy.y) > 0.08) {
      dx = joy.x;
      dy = joy.y;
      this.moveTarget = null;
    }
    if (!dx && !dy && this.moveTarget) {
      const distX = this.moveTarget.x - this.player.x;
      const distY = this.moveTarget.y - this.player.y;
      if (Math.hypot(distX, distY) < 10) {
        this.moveTarget = null;
        this.controller.arrived?.();
      } else {
        dx = distX;
        dy = distY;
      }
    } else if (dx || dy) {
      this.moveTarget = null;
    }
    const length = Math.hypot(dx, dy);
    if (length > 0.08) {
      dx /= Math.max(1, length);
      dy /= Math.max(1, length);
      const speed = this.controller.getSave()?.settings?.reducedMotion ? 215 : 205;
      const nextX = Phaser.Math.Clamp(this.player.x + dx * speed * dt, bounds.left, bounds.right);
      const nextY = Phaser.Math.Clamp(this.player.y + dy * speed * dt, bounds.top, bounds.bottom);
      if (!this.blocked?.(nextX, this.player.y)) this.player.x = nextX;
      if (!this.blocked?.(this.player.x, nextY)) this.player.y = nextY;
      this.walkPhase += dt * 11;
      this.player.bodyVisual.y = 2 + Math.sin(this.walkPhase) * 1.5;
      this.player.scaleX = dx < -0.1 ? -1 : dx > 0.1 ? 1 : this.player.scaleX;
      this.controller.playerMoved?.(this.player.x, this.player.y);
    }
    this.player.setDepth(20 + this.player.y / 10000);
    this.controller.updateNearState?.(this.player.x, this.player.y);
  }
}


export class WorldScene extends BasePlayScene {
  constructor() { super('WorldScene'); }


  create() {
    this.cameras.main.setBackgroundColor('#c8934e');
    this.drawDesert();
    this.drawNile();
    this.drawRoads();
    this.buildings = {};
    this.drawGreatPyramid();
    this.drawKarnak();
    this.drawPalace();
    this.drawKnowledge();
    this.drawMarket();
    this.drawLandscapeDetails();
    this.drawInteractives();
    this.createPlayer(1040, 860);
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(this.player, true, 0.09, 0.09);
    this.cameras.main.setZoom(this.scale.width < 700 ? 0.76 : 1);
    const resize = size => this.cameras.main.setZoom(size.width < 700 ? 0.76 : 1);
    this.scale.on('resize', resize);
    this.events.once('shutdown', () => this.scale.off('resize', resize));
    this.input.on('pointerdown', pointer => {
      if (pointer.event?.target?.tagName !== 'CANVAS') return;
      const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      if (worldPoint.x < 1930) {
        this.moveTarget = { x: worldPoint.x, y: worldPoint.y };
        this.controller.clearSelection?.();
      }
    });
    this.controller.sceneReady?.(this, 'world');
    this.controller.setLocation?.('Ancient Egypt', 'Giza · The Nile Valley');
    this.controller.announceLocation?.('ANCIENT EGYPT', 'World I · The Gift of the Nile');
  }


  drawDesert() {
    const g = this.add.graphics();
    g.fillStyle(0xc99450, 1).fillRect(0, 0, WORLD_W, WORLD_H);
    g.fillStyle(0xd6a45b, 0.45);
    for (let i = 0; i < 18; i++) {
      g.fillEllipse(160 + i * 139, 150 + (i * 173) % 1400, 350 + (i % 4) * 80, 90 + (i % 3) * 45);
    }
    g.lineStyle(2, 0x9e6c36, 0.17);
    for (let i = 0; i < 48; i++) {
      const x = (i * 227) % 1900;
      const y = (i * 137) % WORLD_H;
      g.beginPath().arc(x, y, 50 + (i % 5) * 15, 0.15, 2.6).strokePath();
    }
    g.fillStyle(0x6e492a, 0.12);
    for (let i = 0; i < 400; i++) g.fillCircle((i * 83) % 1940, (i * 191) % WORLD_H, 1 + (i % 3));
    g.lineStyle(5, 0x694526, 0.45).strokeRect(5, 5, WORLD_W - 10, WORLD_H - 10);
  }


  drawNile() {
    const g = this.add.graphics();
    g.fillStyle(0x236c82, 1).fillRect(1950, 0, 450, WORLD_H);
    g.fillStyle(0x2d8594, 0.8);
    for (let y = 0; y < WORLD_H; y += 90) g.fillEllipse(2020 + Math.sin(y) * 45, y, 260, 100);
    g.lineStyle(4, 0x91c3b4, 0.5);
    for (let y = 30; y < WORLD_H; y += 70) {
      g.beginPath().moveTo(1970, y).lineTo(2005, y + 10).lineTo(2040, y).lineTo(2075, y + 10).lineTo(2110, y).strokePath();
    }
    g.fillStyle(0x5c8b50, 1).fillRect(1918, 0, 33, WORLD_H);
    g.fillStyle(0x81a65a, 0.8);
    for (let y = 0; y < WORLD_H; y += 22) {
      g.fillTriangle(1925, y, 1914, y - 18, 1931, y - 5);
      g.fillTriangle(1941, y + 8, 1950, y - 12, 1946, y + 13);
    }
    g.fillStyle(0xb38649, 1).fillRect(1884, 0, 35, WORLD_H);
    text(this, 2170, 1560, 'THE NILE', 23, '#b8e1dc').setRotation(-Math.PI / 2);
  }


  drawRoads() {
    const g = this.add.graphics();
    g.lineStyle(38, 0xb48244, 0.7);
    g.beginPath().moveTo(1030, 850).lineTo(850, 600).lineTo(580, 520).strokePath();
    g.beginPath().moveTo(1030, 850).lineTo(1260, 670).lineTo(1340, 490).strokePath();
    g.beginPath().moveTo(1030, 850).lineTo(950, 1130).strokePath();
    g.beginPath().moveTo(1030, 850).lineTo(1450, 1050).lineTo(1660, 1180).lineTo(1880, 1220).strokePath();
    g.lineStyle(3, 0xe5bd72, 0.3);
    g.beginPath().moveTo(1030, 850).lineTo(1450, 1050).lineTo(1660, 1180).strokePath();
  }


  drawGreatPyramid() {
    const g = this.add.graphics();
    g.fillStyle(0x6f4428, 0.22).fillEllipse(550, 525, 470, 100);
    g.fillStyle(0xd2a25a, 1).fillTriangle(270, 530, 555, 180, 840, 530);
    g.fillStyle(0x9d6d39, 1).fillTriangle(555, 180, 840, 530, 620, 530);
    g.lineStyle(2, 0x7b502e, 0.45);
    for (let i = 1; i < 11; i++) {
      const y = 180 + i * 32;
      const half = i * 26.5;
      g.lineBetween(555 - half, y, 555 + half, y);
    }
    for (let i = 0; i < 8; i++) g.lineBetween(555, 180, 385 + i * 48, 530);
    g.fillStyle(0x2a2119, 1).fillRect(532, 492, 46, 38);
    g.fillStyle(0xe4bd69, 0.7).fillTriangle(320, 310, 555, 180, 660, 310);
    this.add.text(555, 130, 'GREAT PYRAMID', { fontFamily: FONT, fontSize: '22px', color: '#3c260f', fontStyle: 'bold' }).setOrigin(0.5);
    text(this, 555, 570, 'OF GIZA', 13, '#ffe4a6');
    addWorldObject(this, this.controller, { id: 'pyramid', kind: 'building', building: 'pyramid', name: 'Great Pyramid of Giza', icon: '🔺', description: 'Enter the corridors, chambers, and secrets of Khufu’s monument.', x: 555, y: 430, w: 400, h: 320, action: 'Explore Pyramid', approachX: 555, approachY: 565 });
  }


  drawKarnak() {
    const x = 1340;
    const y = 350;
    const g = this.add.graphics();
    g.fillStyle(0x704426, 0.25).fillEllipse(x, y + 130, 450, 80);
    g.fillStyle(0xd4ad68, 1).fillRect(x - 210, y - 80, 420, 230);
    g.fillStyle(0xb38245, 1).fillRect(x - 240, y - 100, 70, 250).fillRect(x + 170, y - 100, 70, 250);
    g.fillStyle(0x49351f, 1);
    for (let i = 0; i < 8; i++) {
      g.fillRect(x - 155 + i * 43, y - 55, 25, 150);
      g.fillCircle(x - 142 + i * 43, y - 57, 17);
    }
    g.fillStyle(0xe2be70, 1).fillTriangle(x - 245, y - 100, x - 205, y - 145, x - 165, y - 100).fillTriangle(x + 165, y - 100, x + 205, y - 145, x + 245, y - 100);
    g.fillStyle(0x694528, 0.4).fillRect(x - 30, y + 10, 60, 95);
    g.fillStyle(0x327c83, 1);
    for (let i = 0; i < 8; i++) g.fillCircle(x - 148 + i * 43, y - 60, 5);
    text(this, x, y - 165, 'TEMPLE OF KARNAK', 21, '#ffe1a0');
    addWorldObject(this, this.controller, { id: 'karnak', kind: 'building', building: 'karnak', name: 'Temple of Karnak', icon: '🏛️', description: 'Explore the great columns, recover lost discoveries, and face the guardian.', x, y: y + 20, w: 450, h: 270, action: 'Enter Temple', approachX: x, approachY: y + 155 });
  }


  drawPalace() {
    const x = 1510;
    const y = 1020;
    const g = this.add.graphics();
    g.fillStyle(0x6a4527, 0.24).fillEllipse(x, y + 95, 380, 80);
    g.fillStyle(0xe0c07d, 1).fillRect(x - 165, y - 75, 330, 175);
    g.fillStyle(0xb87e43, 1).fillRect(x - 190, y - 95, 75, 195).fillRect(x + 115, y - 95, 75, 195);
    g.fillStyle(0x327784, 1).fillRect(x - 160, y - 55, 320, 19);
    g.fillStyle(0x593a23, 1);
    for (let i = 0; i < 6; i++) g.fillRect(x - 125 + i * 50, y - 28, 20, 100);
    g.fillStyle(0x3c2b1c, 1).fillRoundedRect(x - 30, y + 20, 60, 75, 25);
    g.fillStyle(0xd2a44f, 1);
    for (let i = 0; i < 6; i++) g.fillTriangle(x - 190 + i * 15, y - 95, x - 182 + i * 15, y - 115, x - 175 + i * 15, y - 95);
    g.fillStyle(0x8f5f30, 1).fillTriangle(x + 115, y - 95, x + 153, y - 130, x + 190, y - 95);
    text(this, x, y - 145, 'ROYAL PALACE', 20, '#ffe2a0');
    addWorldObject(this, this.controller, { id: 'palace', kind: 'building', building: 'palace', name: 'Royal Palace', icon: '👑', description: 'Meet Cleopatra VII, speak with the court, and undertake a diplomatic mission.', x, y, w: 360, h: 230, action: 'Request Audience', approachX: x, approachY: y + 120 });
  }


  drawKnowledge() {
    const x = 920;
    const y = 1190;
    const g = this.add.graphics();
    g.fillStyle(0x684326, 0.22).fillEllipse(x, y + 75, 330, 60);
    g.fillStyle(0xd7b672, 1).fillRect(x - 145, y - 70, 290, 145);
    g.fillStyle(0xa57640, 1).fillTriangle(x - 165, y - 70, x, y - 145, x + 165, y - 70);
    g.lineStyle(3, 0x6f4b2b, 0.6);
    for (let i = 0; i < 7; i++) g.lineBetween(x - 110 + i * 37, y - 65, x - 110 + i * 37, y + 70);
    g.fillStyle(0x306473, 1).fillRect(x - 130, y - 48, 260, 14);
    g.fillStyle(0x37291a, 1).fillRoundedRect(x - 27, y + 4, 54, 71, 22);
    g.fillStyle(0x2a7580, 1).fillCircle(x, y - 77, 20).setStrokeStyle?.(2, 0xe7c065);
    text(this, x, y - 166, 'HOUSE OF KNOWLEDGE', 18, '#ffe1a0');
    text(this, x, y - 77, '𓂀', 24, '#f8d77c');
    addWorldObject(this, this.controller, { id: 'knowledge', kind: 'building', building: 'knowledge', name: 'House of Knowledge', icon: '📜', description: 'Answer history quizzes, restore timelines, and study ancient discoveries.', x, y, w: 300, h: 210, action: 'Enter Library', approachX: x, approachY: y + 100 });
  }


  drawMarket() {
    const x = 1680;
    const y = 1240;
    const g = this.add.graphics();
    g.fillStyle(0x6b4226, 0.2).fillEllipse(x, y + 85, 390, 75);
    for (let i = 0; i < 4; i++) {
      const bx = x - 150 + i * 100;
      g.fillStyle(i % 2 ? 0x7e3f2d : 0xb64f31, 1).fillTriangle(bx - 55, y - 20, bx, y - 80, bx + 55, y - 20);
      g.fillStyle(0xe1c183, 1).fillRect(bx - 44, y - 18, 88, 75);
      g.fillStyle(0x725035, 1).fillRect(bx - 50, y + 50, 100, 12);
      g.fillStyle(0x9a6b38, 1);
      for (let j = 0; j < 4; j++) g.fillCircle(bx - 30 + j * 20, y + 37, 6);
    }
    g.fillStyle(0x6b4226, 0.2).fillEllipse(x, y + 85, 390, 75);
    text(this, x, y - 108, 'RIVERSIDE MARKET', 19, '#ffe0a0');
    addWorldObject(this, this.controller, { id: 'market', kind: 'building', building: 'market', name: 'Riverside Marketplace', icon: '🏺', description: 'Trade with merchants, hear rumors, and find clues to a stolen artifact.', x, y, w: 370, h: 180, action: 'Visit Market', approachX: x, approachY: y + 105 });
  }


  drawLandscapeDetails() {
    const g = this.add.graphics();
    // Smaller pyramids and distant desert silhouettes.
    [[190, 330, .58], [860, 240, .42], [1810, 610, .5]].forEach(([x, y, s]) => {
      g.fillStyle(0x8e6035, 0.2).fillEllipse(x, y + 100 * s, 240 * s, 45 * s);
      g.fillStyle(0xbc8c4d, 1).fillTriangle(x - 120 * s, y + 90 * s, x, y - 100 * s, x + 120 * s, y + 90 * s);
      g.fillStyle(0x8f6035, 1).fillTriangle(x, y - 100 * s, x + 120 * s, y + 90 * s, x + 25 * s, y + 90 * s);
    });
    // Palm groves.
    for (let i = 0; i < 24; i++) {
      const x = 1790 + (i % 4) * 31;
      const y = 100 + Math.floor(i / 4) * 270 + (i % 2) * 40;
      g.fillStyle(0x6c4a2b, 1).fillRect(x - 3, y, 6, 36);
      g.fillStyle(0x4f793e, 1);
      for (let j = 0; j < 6; j++) g.fillEllipse(x + Math.cos(j) * 15, y + Math.sin(j) * 10, 27, 10);
    }
    // Fallen columns and ancient ruins.
    for (let i = 0; i < 5; i++) {
      g.fillStyle(0xb68c53, 1).fillRect(235 + i * 50, 1230 + (i % 2) * 20, 34, 72);
      g.fillStyle(0xd0a465, 1).fillRect(229 + i * 50, 1224 + (i % 2) * 20, 46, 12);
    }
    g.fillStyle(0x7a5534, 0.4).fillEllipse(390, 1370, 340, 70);
    text(this, 395, 1190, 'WESTERN RUINS', 15, '#ffe0a0');
    // Sphinx silhouette near Karnak.
    g.fillStyle(0xc49350, 1).fillRect(1130, 565, 100, 35).fillCircle(1225, 555, 29);
    g.fillTriangle(1225, 534, 1218, 507, 1237, 530);
    g.fillStyle(0x6a4529, 0.35).fillEllipse(1170, 606, 150, 25);
  }


  drawInteractives() {
    const g = this.add.graphics();
    // Obelisks.
    [[1190, 330], [1490, 330]].forEach(([x, y], i) => {
      g.fillStyle(0x6c482b, 0.25).fillEllipse(x, y + 60, 55, 20);
      g.fillStyle(0xd2a35b, 1).fillRect(x - 12, y - 55, 24, 118).fillTriangle(x - 12, y - 55, x, y - 82, x + 12, y - 55);
      g.fillStyle(0xf0cd70, 1).fillTriangle(x - 8, y - 60, x, y - 76, x + 8, y - 60);
      g.lineStyle(2, 0x7e522f, .6);
      for (let j = 0; j < 3; j++) g.lineBetween(x - 7, y - 35 + j * 25, x + 7, y - 30 + j * 25);
      text(this, x, y - 98, i ? 'EAST OBELISK' : 'WEST OBELISK', 10, '#ffe6ac');
      addWorldObject(this, this.controller, { id: `obelisk-${i}`, kind: 'obelisk', name: i ? 'Obelisk of the Rising Sun' : 'Obelisk of Thutmose', icon: '𓉶', description: 'A granite needle inscribed with royal names and sacred dedications.', x, y, action: 'Read Inscription', approachX: x, approachY: y + 90 });
    });
    // Statues.
    [[1430, 570, 'Guardian Statue'], [1030, 720, 'Statue of a Scribe'], [1660, 920, 'Veiled Royal Statue']].forEach(([x, y, name], i) => {
      g.fillStyle(0x6a4529, 0.22).fillEllipse(x, y + 40, 80, 24);
      g.fillStyle(0xb6874e, 1).fillRect(x - 24, y + 17, 48, 23);
      g.fillStyle(0xc79a59, 1).fillRect(x - 15, y - 37, 30, 58).fillCircle(x, y - 48, 19);
      g.fillStyle(0x3e7b80, 1).fillRect(x - 19, y - 63, 38, 8);
      addWorldObject(this, this.controller, { id: i === 2 ? 'statue-nefertiti' : `statue-${i}`, kind: 'statue', name, icon: '𓀾', description: i === 2 ? 'A royal figure whose painted features were carefully chiseled away.' : 'An ancient sculpture warmed by the desert sun.', x, y, action: 'Examine Statue', approachX: x, approachY: y + 65 });
    });
    // Treasure chests.
    [[745, 1160, 'sunken'], [1760, 700, 'merchant'], [310, 1450, 'ruins']].forEach(([x, y, id]) => {
      g.fillStyle(0x6a421f, .25).fillEllipse(x, y + 15, 55, 16);
      g.fillStyle(0x754321, 1).fillRoundedRect(x - 22, y - 10, 44, 30, 5);
      g.fillStyle(0xd7a544, 1).fillRect(x - 22, y - 3, 44, 5).fillRect(x - 3, y - 5, 6, 13);
      addWorldObject(this, this.controller, { id: `chest-${id}`, kind: 'chest', chestId: id, name: 'Weathered Treasure Chest', icon: '🧰', description: 'An old cedar chest bound with bronze.', x, y, action: 'Open Chest', approachX: x, approachY: y + 40 });
    });
    // Stone tablet.
    g.fillStyle(0xa47b46, 1).fillRoundedRect(845, 1380, 47, 62, 8);
    g.lineStyle(2, 0x5f3c24, .6);
    for (let i = 0; i < 4; i++) g.lineBetween(854, 1394 + i * 11, 882, 1394 + i * 11);
    addWorldObject(this, this.controller, { id: 'tablet-west', kind: 'inscription', inscriptionId: 'west-tablet', name: 'Sandstone Tablet', icon: '𓏟', description: 'A worn tablet bearing three columns of hieroglyphs.', x: 868, y: 1410, action: 'Decipher Tablet', approachX: 868, approachY: 1460 });
    // Hidden entrance.
    g.fillStyle(0x5c3924, .4).fillEllipse(350, 1450, 110, 40);
    g.fillStyle(0x6f492c, 1).fillTriangle(290, 1450, 350, 1370, 410, 1450);
    g.fillStyle(0x241a13, 1).fillCircle(350, 1438, 24);
    text(this, 350, 1340, 'A FAINT DRAFT…', 10, '#ffe0a0');
    addWorldObject(this, this.controller, { id: 'hidden-ruins', kind: 'hidden', name: 'Suspicious Stone Slab', icon: '𓉐', description: 'Cold air rises from beneath a slab marked with a faded sun disc.', x: 350, y: 1430, action: 'Investigate', approachX: 350, approachY: 1480 });
    // Boats.
    [[2015, 650, 'north'], [2015, 1370, 'south']].forEach(([x, y, id], i) => {
      g.fillStyle(0x173f54, .3).fillEllipse(x, y + 18, 130, 25);
      g.fillStyle(0x7b4928, 1).fillTriangle(x - 75, y, x + 75, y, x + 48, y + 28, x - 42, y + 28);
      g.fillStyle(0xd9b66c, 1).fillRect(x - 3, y - 85, 6, 87);
      g.fillStyle(0xeee0b5, 1).fillTriangle(x + 3, y - 82, x + 3, y - 20, x + 58, y - 25);
      g.lineStyle(2, 0x54331d).lineBetween(x - 60, y + 8, x + 60, y + 8);
      text(this, x - 35, y - 102, i ? 'SOUTHERN FERRY' : 'NORTHERN FERRY', 11, '#d9f3e9');
      addWorldObject(this, this.controller, { id: `boat-${id}`, kind: 'boat', boatId: id, name: i ? 'Southern Papyrus Ferry' : 'Northern Cedar Boat', icon: '⛵', description: 'A river-worthy vessel with a patient captain and stories of the Nile.', x: x - 65, y, w: 150, h: 130, action: 'Speak to Captain', approachX: 1900, approachY: y });
    });
    // Boss gate.
    g.fillStyle(0x573923, 1).fillRect(2100, 145, 35, 160).fillRect(2240, 145, 35, 160).fillRect(2100, 145, 175, 30);
    g.fillStyle(0x34a0a0, .7);
    for (let i = 0; i < 4; i++) g.fillRect(2144 + i * 23, 180, 9, 120);
    text(this, 2188, 115, 'GATE OF SOBEK', 16, '#d7f1e6');
    addWorldObject(this, this.controller, { id: 'boss-gate', kind: 'bossGate', name: 'Boss Gate: River Colossus', icon: '🐊', description: 'Turquoise chains seal a gate above the deep Nile. Something enormous moves below.', x: 2188, y: 230, w: 180, h: 190, action: 'Challenge the Gate', approachX: 1880, approachY: 250 });
    // NPCs.
    this.drawNPC(1080, 900, 'mira', 'Mira · Explorer', '🧭');
    this.drawNPC(1600, 1160, 'scribe', 'Royal Scribe', '📜');
    this.drawNPC(1110, 500, 'worker', 'Pyramid Worker', '⚒️');
  }


  drawNPC(x, y, id, name, icon) {
    const g = this.add.graphics();
    g.fillStyle(0x46301c, .23).fillEllipse(x, y + 16, 35, 13);
    g.fillStyle(id === 'scribe' ? 0x6a4c81 : 0x9c5c35, 1).fillTriangle(x - 15, y + 16, x, y - 17, x + 15, y + 16);
    g.fillStyle(0xce9462, 1).fillCircle(x, y - 21, 9);
    g.fillStyle(0x241b13, 1).arc(x, y - 24, 10, Math.PI, Math.PI * 2).fillPath();
    text(this, x, y - 49, name, 11, '#ffe5ae');
    addWorldObject(this, this.controller, { id: `npc-${id}`, kind: 'npc', npcId: id, name: name.replace(' · Explorer', ''), icon, description: id === 'mira' ? 'A fellow explorer documenting Egypt’s forgotten places.' : id === 'scribe' ? 'A palace scribe carrying sealed diplomatic correspondence.' : 'A skilled mason with knowledge of the pyramid’s passages.', x, y, w: 60, h: 80, action: 'Talk', approachX: x + 45, approachY: y });
  }


  blocked(x, y) {
    return x > 1934 || x < 35 || y < 60 || y > 1640;
  }


  update(time, delta) {
    this.updatePlayer(time, delta, { left: 40, right: 1925, top: 80, bottom: 1620 });
  }
}


export class InteriorScene extends BasePlayScene {
  constructor() { super('InteriorScene'); }


  init(data) {
    super.init(data);
    this.building = data.building || 'pyramid';
    this.roomId = data.room || 'entrance';
  }


  create() {
    const room = this.controller.getRoom(this.building, this.roomId);
    if (!room) {
      this.controller.exitBuilding();
      return;
    }
    this.room = room;
    this.cameras.main.setBackgroundColor('#19130e');
    this.drawRoom(room);
    this.createPlayer(room.spawn?.x || 600, room.spawn?.y || 675);
    this.cameras.main.setBounds(0, 0, 1200, 800);
    this.cameras.main.setZoom(this.scale.width < 700 ? 0.72 : 0.9);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    const resize = size => this.cameras.main.setZoom(size.width < 700 ? 0.72 : 0.9);
    this.scale.on('resize', resize);
    this.events.once('shutdown', () => this.scale.off('resize', resize));
    this.input.on('pointerdown', pointer => {
      if (pointer.event?.target?.tagName !== 'CANVAS') return;
      const point = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      if (point.x > 75 && point.x < 1125 && point.y > 140 && point.y < 690) {
        this.moveTarget = { x: point.x, y: point.y };
        this.controller.clearSelection?.();
      }
    });
    this.controller.sceneReady?.(this, 'interior', this.building, this.roomId);
    this.controller.setLocation?.(this.controller.getBuildingName(this.building), room.name);
    this.controller.announceLocation?.(room.name.toUpperCase(), this.controller.getBuildingName(this.building));
    if (this.building === 'pyramid' && !this.controller.getSave().flags['pyramid-entered']) {
      this.controller.flag('pyramid-entered');
    }
  }


  drawRoom(room) {
    const g = this.add.graphics();
    const themes = {
      pyramid: { floor: 0x8a6238, wall: 0x3c2a1c, accent: 0xc2944f, dark: 0x21170f },
      karnak: { floor: 0xb28b54, wall: 0x6f4c2d, accent: 0xd9b66b, dark: 0x392918 },
      palace: { floor: 0xb79867, wall: 0x67536a, accent: 0xd5af59, dark: 0x302636 },
      knowledge: { floor: 0xa68a5d, wall: 0x5c5139, accent: 0x3d7b7a, dark: 0x2e291e },
      market: { floor: 0xb48149, wall: 0x755035, accent: 0x317884, dark: 0x3c291b },
      tomb: { floor: 0x5b4a37, wall: 0x241d19, accent: 0xc09444, dark: 0x17130f },
    };
    const t = themes[this.building] || themes.pyramid;
    g.fillStyle(t.dark, 1).fillRect(0, 0, 1200, 800);
    g.fillStyle(t.wall, 1).fillRect(35, 35, 1130, 730);
    g.fillStyle(t.floor, 1).fillRect(65, 100, 1070, 630);
    g.lineStyle(2, 0x4b341f, 0.32);
    for (let x = 65; x < 1135; x += 75) g.lineBetween(x, 100, x, 730);
    for (let y = 100; y < 730; y += 60) g.lineBetween(65, y, 1135, y);
    g.fillStyle(t.accent, 1).fillRect(65, 89, 1070, 11).fillRect(65, 728, 1070, 8);
    // Door behind the player.
    g.fillStyle(0x21170f, 1).fillRoundedRect(550, 705, 100, 60, 35);
    g.lineStyle(4, t.accent, .8).strokeRoundedRect(550, 705, 100, 60, 35);
    text(this, 600, 755, 'EXIT', 10, '#f3d18a');
    addWorldObject(this, this.controller, { id: 'exit', kind: 'exitBuilding', name: 'Return to Egypt', icon: '🚪', description: 'Step back into the sunlight of the Nile Valley.', x: 600, y: 710, w: 110, h: 80, action: 'Go Outside', approachX: 600, approachY: 665 });


    if (this.building === 'pyramid') this.decoratePyramid(g, t, room);
    if (this.building === 'karnak') this.decorateKarnak(g, t, room);
    if (this.building === 'palace') this.decoratePalace(g, t, room);
    if (this.building === 'knowledge') this.decorateKnowledge(g, t, room);
    if (this.building === 'market') this.decorateMarket(g, t, room);
    if (this.building === 'tomb') this.decorateTomb(g, t, room);


    (room.exits || []).forEach(exit => {
      const ex = this.add.graphics();
      ex.fillStyle(0x2d2015, 1).fillRoundedRect(exit.x - 40, exit.y - 55, 80, 100, 30);
      ex.lineStyle(3, t.accent, .9).strokeRoundedRect(exit.x - 40, exit.y - 55, 80, 100, 30);
      ex.fillStyle(t.accent, 1).fillCircle(exit.x + 22, exit.y, 3);
      text(this, exit.x, exit.y - 73, exit.label, 12, '#ffe3a1');
      addWorldObject(this, this.controller, { ...exit, id: `exit-${exit.room}`, kind: 'roomExit', name: exit.name || exit.label, icon: '🚪', description: exit.description || `Continue to ${exit.label}.`, action: 'Enter Passage', approachX: exit.x, approachY: exit.y + 75, w: 95, h: 120 });
    });


    (room.objects || []).forEach(obj => this.drawInteriorObject(obj, t));
    text(this, 600, 61, room.name, 25, '#f6d58c');
    text(this, 600, 123, room.hint || 'Click objects to inspect them. Walk with WASD, arrows, or the touch joystick.', 12, '#f0d7a7');
  }


  decoratePyramid(g, t, room) {
    g.lineStyle(3, 0xd3a45c, .18);
    for (let i = 0; i < 8; i++) g.lineBetween(120, 180 + i * 65, 1080, 180 + i * 65);
    for (let i = 0; i < 5; i++) {
      g.fillStyle(0x46311f, 1).fillTriangle(120 + i * 240, 660, 230 + i * 240, 190, 340 + i * 240, 660);
      g.lineStyle(2, 0xc59552, .3);
      for (let j = 0; j < 6; j++) g.lineBetween(160 + i * 240, 540 - j * 57, 295 + i * 240, 540 - j * 57);
    }
    if (room.id === 'king') {
      g.fillStyle(0x5c3d23, 1).fillRoundedRect(490, 250, 220, 95, 9);
      g.fillStyle(0xb58a4a, 1).fillRect(500, 240, 200, 14);
      text(this, 600, 303, '𓂀  𓆣  𓋹', 32, '#d4ad61');
    }
  }


  decorateKarnak(g, t, room) {
    for (let i = 0; i < 8; i++) {
      const x = 135 + (i % 4) * 305;
      const y = i < 4 ? 245 : 540;
      g.fillStyle(0x6d4c2d, .25).fillEllipse(x, y + 75, 95, 25);
      g.fillStyle(0xd0a664, 1).fillRect(x - 28, y - 65, 56, 138).fillCircle(x, y - 65, 34);
      g.fillStyle(0x4f7b75, 1).fillRect(x - 32, y - 52, 64, 12);
      g.fillStyle(0xd8b56b, 1).fillRect(x - 38, y + 65, 76, 13);
      text(this, x, y - 66, '𓆼', 26, '#3b5d54');
    }
  }


  decoratePalace(g, t, room) {
    g.fillStyle(0x523b55, 1).fillRect(85, 135, 24, 560).fillRect(1091, 135, 24, 560);
    g.fillStyle(0xc6a04f, 1);
    for (let y = 160; y < 660; y += 65) g.fillCircle(97, y, 6).fillCircle(1103, y, 6);
    if (room.id === 'throne') {
      g.fillStyle(0x7b3f30, 1).fillTriangle(480, 110, 720, 110, 600, 620).fillTriangle(480, 110, 430, 620, 600, 620);
      g.fillStyle(0xd0a44d, 1).fillRect(500, 245, 200, 15).fillRect(520, 255, 18, 210).fillRect(662, 255, 18, 210);
      g.fillStyle(0x6c4524, 1).fillRect(520, 410, 160, 60);
      text(this, 600, 215, '𓁐', 56, '#f0ce7a');
    }
    if (room.id === 'garden') {
      g.fillStyle(0x377f8d, 1).fillRect(420, 145, 360, 500);
      g.lineStyle(3, 0x87b5aa, .5);
      for (let y = 165; y < 640; y += 40) g.lineBetween(430, y, 770, y + 15);
      g.fillStyle(0x517b44, 1);
      for (let i = 0; i < 16; i++) g.fillCircle(170 + (i % 8) * 140, 200 + Math.floor(i / 8) * 340, 45);
    }
  }


  decorateKnowledge(g, t, room) {
    g.fillStyle(0x5c3c24, 1);
    for (let i = 0; i < 6; i++) {
      g.fillRect(100 + i * 185, 160, 140, 22).fillRect(108 + i * 185, 180, 12, 130).fillRect(228 + i * 185, 180, 12, 130);
      g.fillStyle(0x8f5d33, 1);
      for (let j = 0; j < 5; j++) g.fillRect(124 + i * 185 + j * 18, 196, 12, 90 - (j % 3) * 15);
      g.fillStyle(0x5c3c24, 1);
    }
    text(this, 600, 360, '𓂀  𓏛  𓆣  𓋹  𓇳', 42, '#b69353');
    if (room.id === 'timeline') {
      g.lineStyle(8, 0xd7b064, 1).lineBetween(190, 470, 1010, 470);
      [250, 455, 660, 865].forEach(x => g.fillStyle(0x3f8182, 1).fillCircle(x, 470, 19));
    }
  }


  decorateMarket(g, t, room) {
    for (let i = 0; i < 4; i++) {
      const x = 185 + i * 275;
      g.fillStyle(i % 2 ? 0x763d2e : 0x9d5133, 1).fillTriangle(x - 100, 250, x, 150, x + 100, 250);
      g.fillStyle(0xe0c38b, 1).fillRect(x - 85, 250, 170, 150);
      g.fillStyle(0x624329, 1).fillRect(x - 95, 380, 190, 22);
      g.fillStyle(0x9f6a38, 1);
      for (let j = 0; j < 5; j++) g.fillCircle(x - 55 + j * 28, 360, 14);
    }
    g.fillStyle(0x376f7c, 1);
    for (let i = 0; i < 7; i++) g.fillRoundedRect(100 + i * 150, 565, 60, 90, 10);
  }


  decorateTomb(g, t, room) {
    g.fillStyle(0x17130f, .45).fillRect(70, 115, 1060, 590);
    g.fillStyle(0xa37b3f, 1);
    for (let i = 0; i < 7; i++) {
      g.fillRect(120 + i * 160, 170, 65, 18).fillRect(128 + i * 160, 188, 12, 150).fillRect(168 + i * 160, 188, 12, 150);
    }
    text(this, 600, 390, '𓂀  𓁹  𓋹  𓁹  𓂀', 58, '#8d6a33');
    g.fillStyle(0x6e4c27, 1).fillRoundedRect(480, 470, 240, 110, 12);
    g.fillStyle(0xd0a34c, 1).fillRect(490, 480, 220, 12).fillRect(590, 475, 14, 105);
  }


  drawInteriorObject(obj, theme) {
    const g = this.add.graphics();
    const x = obj.x;
    const y = obj.y;
    g.fillStyle(0x2d1d10, .28).fillEllipse(x, y + 26, 68, 22);
    if (obj.kind === 'npc') {
      g.fillStyle(obj.color || 0x705181, 1).fillTriangle(x - 20, y + 26, x, y - 28, x + 20, y + 26);
      g.fillStyle(0xd5a173, 1).fillCircle(x, y - 34, 14);
      g.fillStyle(0x2b1c15, 1).arc(x, y - 38, 15, Math.PI, Math.PI * 2).fillPath();
    } else if (obj.kind === 'inscription' || obj.kind === 'tablet') {
      g.fillStyle(0xb0874c, 1).fillRoundedRect(x - 29, y - 37, 58, 70, 8);
      g.lineStyle(2, 0x654325, .7);
      for (let i = 0; i < 4; i++) g.lineBetween(x - 18, y - 20 + i * 13, x + 18, y - 20 + i * 13);
    } else if (obj.kind === 'chest') {
      g.fillStyle(0x72421f, 1).fillRoundedRect(x - 30, y - 18, 60, 44, 7);
      g.fillStyle(0xd6a142, 1).fillRect(x - 30, y - 4, 60, 6).fillRect(x - 4, y - 6, 8, 18);
    } else if (obj.kind === 'puzzle') {
      g.fillStyle(0x3d2b1d, 1).fillCircle(x, y, 40);
      g.lineStyle(3, 0xd3a44e, 1).strokeCircle(x, y, 32);
      text(this, x, y, '𓇳', 34, '#e4bb62');
    } else if (obj.kind === 'quiz' || obj.kind === 'timeline') {
      g.fillStyle(0x3b7476, 1).fillRoundedRect(x - 38, y - 30, 76, 60, 6);
      g.fillStyle(0xe0c17f, 1).fillRect(x - 27, y - 19, 54, 5).fillRect(x - 27, y - 4, 54, 5).fillRect(x - 27, y + 11, 37, 5);
    } else if (obj.kind === 'guardian' || obj.kind === 'battle') {
      g.fillStyle(0x715135, 1).fillRect(x - 30, y - 35, 60, 75).fillCircle(x, y - 38, 31);
      g.fillStyle(0x40b5a5, 1).fillCircle(x - 11, y - 42, 5).fillCircle(x + 11, y - 42, 5);
      g.fillStyle(0x2a2018, 1).fillRect(x - 37, y + 35, 74, 12);
    } else if (obj.kind === 'artifact') {
      g.fillStyle(0xd3aa53, 1).fillRoundedRect(x - 19, y - 30, 38, 63, 11);
      g.fillStyle(0x43828a, 1).fillRect(x - 19, y - 10, 38, 11);
      g.fillStyle(0xd8bd74, 1).fillTriangle(x - 15, y - 30, x, y - 48, x + 15, y - 30);
    } else if (obj.kind === 'discovery') {
      g.fillStyle(0xc19750, 1).fillRect(x - 10, y - 44, 20, 85).fillTriangle(x - 10, y - 44, x, y - 65, x + 10, y - 44);
    } else {
      g.fillStyle(theme.accent, 1).fillCircle(x, y, 25);
      text(this, x, y, obj.icon || '◆', 23, '#30200f');
    }
    text(this, x, y - 72, obj.name, 12, '#ffe2a4');
    addWorldObject(this, this.controller, { ...obj, action: obj.action || 'Inspect', approachX: obj.approachX ?? x, approachY: obj.approachY ?? y + 70, w: obj.w || 90, h: obj.h || 100 });
  }


  blocked(x, y) { return x < 90 || x > 1110 || y < 145 || y > 690; }


  update(time, delta) {
    this.updatePlayer(time, delta, { left: 95, right: 1105, top: 155, bottom: 680 });
  }
}


export function createGame(parent, controller) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: parent.clientWidth || window.innerWidth,
    height: parent.clientHeight || window.innerHeight,
    backgroundColor: '#c48d4b',
    scene: [],
    render: { antialias: true, pixelArt: false, roundPixels: true },
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 3, touch: { capture: true } },
    callbacks: {
      postBoot: game => {
        game.registry.set('controller', controller);
        game.scene.add('WorldScene', WorldScene, false);
        game.scene.add('InteriorScene', InteriorScene, false);
        game.scene.start('WorldScene', { controller });
      },
    },
  });
}