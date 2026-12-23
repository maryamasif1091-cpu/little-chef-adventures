/**
 * SpeechBubble.js
 * ------------------------------------------------------------------
 * Comic-style speech bubble with a typewriter text effect.
 * The tail points down-left by default (tail: 'left' | 'right' | 'none').
 */
import * as Phaser from 'phaser';
import { COLORS, FONTS, CSS } from '../utils/constants.js';

export default class SpeechBubble extends Phaser.GameObjects.Container {
    constructor(scene, x, y, opts = {}) {
        super(scene, x, y);
        this.maxW = opts.width ?? 320;
        this.tail = opts.tail ?? 'left';
        this.fontSize = opts.fontSize ?? 22;
        this.gfx = scene.add.graphics();
        this.text = scene.add.text(0, 0, '', {
            fontFamily: FONTS.body, fontSize: `${this.fontSize}px`, fontStyle: 'bold', color: CSS.brown,
            align: 'center', wordWrap: { width: this.maxW - 40, useAdvancedWrap: true }, lineSpacing: 4
        }).setOrigin(0.5);
        this.add([this.gfx, this.text]);
        this.setVisible(false);
        this.setDepth(opts.depth ?? 500);
        scene.add.existing(this);
    }

    /** Draws the bubble sized for the final text, so it does not jump while typing. */
    layout(fullText) {
        this.text.setText(fullText);
        const w = Math.max(140, Math.min(this.maxW, this.text.width + 44));
        const h = this.text.height + 34;
        this.text.setText('');
        const g = this.gfx;
        g.clear();
        g.fillStyle(0x000000, 0.15).fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 24);
        g.fillStyle(COLORS.white, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 24);
        g.lineStyle(4, COLORS.brown, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 24);
        if (this.tail !== 'none') {
            const d = this.tail === 'left' ? -1 : 1;
            const bx = d * w * 0.22, tipX = d * w * 0.34, tipY = h / 2 + 26;
            // white triangle covers the bubble outline where the tail joins
            g.fillStyle(COLORS.white, 1).fillTriangle(bx - 16, h / 2 - 3, bx + 16, h / 2 - 3, tipX, tipY);
            g.lineStyle(4, COLORS.brown, 1);
            g.lineBetween(bx - 16, h / 2, tipX, tipY);
            g.lineBetween(tipX, tipY, bx + 16, h / 2);
        }
        this.bubbleH = h;
    }

    /** Show text with a typewriter effect. */
    say(message, opts = {}) {
        this.typeEvent?.remove();
        this.hideEvent?.remove();
        this.layout(message);
        this.setVisible(true).setScale(0.3).setAlpha(0);
        this.scene.tweens.add({ targets: this, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
        let i = 0;
        const speed = opts.speed ?? 22;
        this.typeEvent = this.scene.time.addEvent({
            delay: speed, repeat: message.length - 1,
            callback: () => { i++; this.text.setText(message.slice(0, i)); }
        });
        if (opts.hideAfter) {
            this.hideEvent = this.scene.time.delayedCall(opts.hideAfter + message.length * speed, () => this.hide());
        }
        return this;
    }

    hide() {
        this.scene.tweens.add({ targets: this, scale: 0.6, alpha: 0, duration: 180, onComplete: () => this.setVisible(false) });
    }
}
