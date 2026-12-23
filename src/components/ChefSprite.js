/**
 * ChefSprite.js
 * ------------------------------------------------------------------
 * An animated cartoon character (chef OR customer).
 * Adds life with: idle breathing, random blinking, expression changes,
 * hops, waves and a bouncy walk. The image origin is at the feet.
 *
 *   const chef = new ChefSprite(scene, 200, 600, { look });
 *   const cust = new ChefSprite(scene, 900, 600, { customer });
 */
import * as Phaser from 'phaser';
import { chefTexture, customerTexture } from '../art/ArtFactory.js';

export default class ChefSprite extends Phaser.GameObjects.Container {
    constructor(scene, x, y, opts = {}) {
        super(scene, x, y);
        this.look = opts.look || null;
        this.customer = opts.customer || null;
        this.expression = opts.expression || 'happy';

        this.body = scene.add.image(0, 0, this.textureFor(this.expression, false)).setOrigin(0.5, 1);
        this.add(this.body);
        this.setScale(opts.scale ?? 1);
        scene.add.existing(this);

        // Idle "breathing": gentle squash & stretch from the feet.
        this.breath = scene.tweens.add({
            targets: this.body, scaleY: 1.025, scaleX: 0.99,
            duration: 1100 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });
        this.scheduleBlink();
        this.once(Phaser.GameObjects.Events.DESTROY, () => this.blinkTimer?.remove());
    }

    textureFor(expr, blink) {
        return this.customer
            ? customerTexture(this.scene, this.customer, expr, blink)
            : chefTexture(this.scene, this.look, expr, blink);
    }

    scheduleBlink() {
        this.blinkTimer = this.scene.time.delayedCall(1800 + Math.random() * 2600, () => {
            if (!this.active) return;
            if (!['excited', 'chew'].includes(this.expression)) {
                this.body.setTexture(this.textureFor(this.expression, true));
                this.scene.time.delayedCall(130, () => {
                    if (this.active) this.body.setTexture(this.textureFor(this.expression, false));
                });
            }
            this.scheduleBlink();
        });
    }

    /** Change face. If holdMs is given, return to 'happy' afterwards. */
    setExpression(expr, holdMs = 0) {
        this.expression = expr;
        this.body.setTexture(this.textureFor(expr, false));
        this.scene.tweens.add({ targets: this.body, scaleX: 1.06, scaleY: 0.95, duration: 90, yoyo: true });
        if (holdMs) {
            this.exprTimer?.remove();
            this.exprTimer = this.scene.time.delayedCall(holdMs, () => { if (this.active) this.setExpression('happy'); });
        }
        return this;
    }

    /** Replace the look (used by the custom character preview). */
    setLook(look) {
        this.look = { ...look };
        this.body.setTexture(this.textureFor(this.expression, false));
        return this;
    }

    hop(height = 36) {
        this.scene.tweens.add({
            targets: this.body, y: -height, duration: 220, ease: 'Quad.easeOut', yoyo: true,
            onYoyo: () => {},
            onComplete: () => {
                this.scene.tweens.add({ targets: this.body, scaleY: 0.9, scaleX: 1.08, duration: 80, yoyo: true });
            }
        });
        return this;
    }

    wave() {
        this.scene.tweens.add({ targets: this.body, angle: { from: -6, to: 6 }, duration: 160, yoyo: true, repeat: 2, onComplete: () => { this.body.angle = 0; } });
        return this;
    }

    /** Bouncy walk to a position. */
    walkTo(x, duration = 1200, onComplete) {
        this.setScale(Math.abs(this.scaleX) * (x < this.x ? -1 : 1), this.scaleY);
        const bob = this.scene.tweens.add({ targets: this.body, y: -14, angle: { from: -3, to: 3 }, duration: 160, yoyo: true, repeat: -1 });
        this.scene.tweens.add({
            targets: this, x, duration, ease: 'Sine.easeInOut',
            onComplete: () => {
                bob.stop(); this.body.y = 0; this.body.angle = 0;
                this.setScale(Math.abs(this.scaleX), this.scaleY);
                onComplete?.();
            }
        });
        return this;
    }
}
