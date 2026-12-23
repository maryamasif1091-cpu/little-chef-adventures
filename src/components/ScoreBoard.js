/**
 * ScoreBoard.js
 * ------------------------------------------------------------------
 * HUD pill that shows the current points with a smooth count-up
 * animation and a bounce whenever points are added.
 */
import * as Phaser from 'phaser';
import { COLORS, FONTS, CSS } from '../utils/constants.js';

export default class ScoreBoard extends Phaser.GameObjects.Container {
    constructor(scene, x, y, opts = {}) {
        super(scene, x, y);
        this.value = opts.value ?? 0;
        this.suffix = opts.suffix ?? ' pts';
        const w = opts.width ?? 190, h = 54;

        const g = scene.add.graphics();
        g.fillStyle(0x000000, 0.18).fillRoundedRect(-w / 2, -h / 2 + 5, w, h, h / 2);
        g.fillStyle(COLORS.cream, 1).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        g.lineStyle(4, COLORS.brown, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        this.coin = scene.add.image(-w / 2 + 28, 0, opts.icon || 'fx-star').setScale(0.72);
        this.label = scene.add.text(14, 0, this.format(this.value), {
            fontFamily: FONTS.title, fontSize: '26px', fontStyle: 'bold', color: CSS.brown
        }).setOrigin(0.5);
        this.add([g, this.coin, this.label]);
        this.setDepth(200);
        scene.add.existing(this);
    }

    format(v) { return `${Math.round(v)}${this.suffix}`; }

    /** Animate to a new value. */
    setValue(target) {
        const counter = { v: this.value };
        this.value = target;
        this.scene.tweens.add({
            targets: counter, v: target, duration: 700, ease: 'Cubic.easeOut',
            onUpdate: () => this.label.setText(this.format(counter.v))
        });
        this.scene.tweens.add({ targets: this, scale: { from: 1.18, to: 1 }, duration: 400, ease: 'Back.easeOut' });
        this.scene.tweens.add({ targets: this.coin, angle: { from: 0, to: 360 }, duration: 600, ease: 'Cubic.easeOut' });
    }
}
