/**
 * UIButton.js
 * ------------------------------------------------------------------
 * Chunky cartoon button used across the whole game.
 * - smooth hover grow / press squash animations
 * - click sound
 * - optional Lucide icon (texture 'icon-<name>' created in BootScene)
 * - round "icon only" variant for small toolbar buttons
 *
 * Usage:
 *   new UIButton(scene, 640, 600, 'Start', { onClick: () => ... });
 */
import * as Phaser from 'phaser';
import { COLORS, FONTS } from '../utils/constants.js';
import { Sound } from '../systems/SoundSystem.js';

const VARIANTS = {
    primary: { face: COLORS.orange, depth: COLORS.orangeDark, text: '#FFFFFF' },
    secondary: { face: COLORS.teal, depth: COLORS.tealDark, text: '#FFFFFF' },
    danger: { face: COLORS.tomato, depth: COLORS.tomatoDark, text: '#FFFFFF' },
    light: { face: COLORS.cream, depth: 0xE6CFB2, text: '#4A2C1D' },
    yellow: { face: COLORS.yellow, depth: COLORS.yellowDark, text: '#4A2C1D' }
};

export default class UIButton extends Phaser.GameObjects.Container {
    constructor(scene, x, y, label = '', opts = {}) {
        super(scene, x, y);
        this.opts = opts;
        this.round = !!opts.round;
        this.w = opts.width ?? (this.round ? 64 : 240);
        this.h = opts.height ?? (this.round ? 64 : 72);
        this.variant = VARIANTS[opts.variant || 'primary'];
        this.onClick = opts.onClick || (() => {});
        this.enabled = true;

        this.gfx = scene.add.graphics();
        this.add(this.gfx);
        this.drawFace(false);

        const fontSize = opts.fontSize ?? Math.round(this.h * 0.4);
        let textX = 0;
        if (opts.icon && scene.textures.exists(`icon-${opts.icon}`)) {
            const iconSize = this.round ? this.w * 0.5 : this.h * 0.46;
            this.icon = scene.add.image(0, -3, `icon-${opts.icon}`).setDisplaySize(iconSize, iconSize);
            this.icon.setTint(Phaser.Display.Color.HexStringToColor(this.variant.text).color);
            this.add(this.icon);
            if (label) {
                textX = iconSize * 0.4 + 4;
                this.icon.x = -textX - (label.length * fontSize * 0.27);
            }
        }
        if (label) {
            this.text = scene.add.text(textX, -3, label, {
                fontFamily: FONTS.title, fontSize: `${fontSize}px`, fontStyle: 'bold', color: this.variant.text
            }).setOrigin(0.5);
            this.add(this.text);
        }

        this.setSize(this.w, this.h);
        this.setInteractive({ useHandCursor: true });
        this.on('pointerover', () => this.hover(true));
        this.on('pointerout', () => this.hover(false));
        this.on('pointerdown', () => this.press());
        this.on('pointerup', () => this.release());

        scene.add.existing(this);
    }

    drawFace(pressed) {
        const g = this.gfx, w = this.w, h = this.h, r = this.round ? h / 2 : Math.min(22, h / 2);
        const off = pressed ? 2 : 0;
        g.clear();
        g.fillStyle(0x000000, 0.18);
        g.fillRoundedRect(-w / 2, -h / 2 + 10, w, h, r);
        g.fillStyle(this.variant.depth, 1);
        g.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, r);
        g.fillStyle(this.variant.face, 1);
        g.fillRoundedRect(-w / 2, -h / 2 + off, w, h - 4, r);
        g.fillStyle(0xFFFFFF, 0.28);
        g.fillRoundedRect(-w / 2 + 8, -h / 2 + 5 + off, w - 16, h * 0.32, { tl: r - 4, tr: r - 4, bl: 6, br: 6 });
        g.lineStyle(4, COLORS.brown, 1);
        g.strokeRoundedRect(-w / 2, -h / 2 + off, w, h + 2 - off, r);
    }

    hover(on) {
        if (!this.enabled) return;
        if (on) Sound.hover();
        this.scene.tweens.add({ targets: this, scale: on ? 1.06 : 1, duration: 160, ease: 'Back.easeOut' });
    }

    press() {
        if (!this.enabled) return;
        this.pressed = true;
        this.drawFace(true);
        this.scene.tweens.add({ targets: this, scaleX: 0.95, scaleY: 0.92, duration: 70 });
    }

    release() {
        if (!this.enabled || !this.pressed) return;
        this.pressed = false;
        this.drawFace(false);
        Sound.click();
        this.scene.tweens.add({
            targets: this, scaleX: 1.06, scaleY: 1.06, duration: 140, ease: 'Back.easeOut',
            onComplete: () => this.onClick()
        });
    }

    setEnabled(on) {
        this.enabled = on;
        this.setAlpha(on ? 1 : 0.5);
        if (on) this.setInteractive({ useHandCursor: true }); else this.disableInteractive();
        return this;
    }

    setLabel(t) { if (this.text) this.text.setText(t); return this; }

    /** Gentle attention pulse (e.g. on the main call-to-action). */
    pulse() {
        this.scene.tweens.add({ targets: this, scale: 1.06, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        return this;
    }
}
