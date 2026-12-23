/**
 * BaseCard.js
 * ------------------------------------------------------------------
 * Shared behaviour for selectable cards (characters, dishes, customers):
 * rounded panel, hover lift, click → onSelect, highlighted "selected"
 * state with a soft glow. Subclasses add their own content.
 */
import * as Phaser from 'phaser';
import { COLORS } from '../utils/constants.js';
import { Sound } from '../systems/SoundSystem.js';

export default class BaseCard extends Phaser.GameObjects.Container {
    constructor(scene, x, y, w, h, opts = {}) {
        super(scene, x, y);
        this.w = w; this.h = h;
        this.baseY = y;
        this.onSelect = opts.onSelect || (() => {});
        this.accent = opts.accent ?? COLORS.orange;
        this.selected = false;

        this.glow = scene.add.graphics();
        this.panel = scene.add.graphics();
        this.add([this.glow, this.panel]);
        this.drawPanel();

        this.setSize(w, h);
        this.setInteractive({ useHandCursor: true });
        this.on('pointerover', () => { if (!this.selected) this.lift(-10); Sound.hover(); });
        this.on('pointerout', () => { if (!this.selected) this.lift(0); });
        this.on('pointerup', () => { Sound.pop(); this.onSelect(this); });
        scene.add.existing(this);
    }

    drawPanel() {
        const { w, h } = this;
        const g = this.panel;
        g.clear();
        g.fillStyle(0x000000, 0.16).fillRoundedRect(-w / 2, -h / 2 + 10, w, h, 26);
        g.fillStyle(this.selected ? 0xFFFDF7 : COLORS.cream, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 26);
        // coloured header strip
        g.fillStyle(this.accent, this.selected ? 0.35 : 0.18).fillRoundedRect(-w / 2, -h / 2, w, h * 0.5, { tl: 26, tr: 26, bl: 0, br: 0 });
        g.lineStyle(this.selected ? 6 : 4, this.selected ? this.accent : COLORS.brown, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 26);

        this.glow.clear();
        if (this.selected) {
            for (let i = 4; i > 0; i--) {
                this.glow.fillStyle(this.accent, 0.07 * i).fillRoundedRect(-w / 2 - i * 5, -h / 2 - i * 5, w + i * 10, h + i * 10, 30 + i * 4);
            }
        }
    }

    lift(dy) {
        this.scene.tweens.add({ targets: this, y: this.baseY + dy, duration: 200, ease: 'Back.easeOut' });
    }

    setSelected(on) {
        if (on === this.selected) return this;
        this.selected = on;
        this.drawPanel();
        this.lift(on ? -16 : 0);
        if (on) this.scene.tweens.add({ targets: this, scale: { from: 0.94, to: 1 }, duration: 320, ease: 'Back.easeOut' });
        return this;
    }
}
