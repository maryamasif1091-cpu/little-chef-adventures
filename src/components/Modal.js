/**
 * Modal.js
 * ------------------------------------------------------------------
 * Popup window with a dimmed background (used for "How to Play",
 * step instructions and confirmations). Animates in with a bounce.
 */
import * as Phaser from 'phaser';
import UIButton from './UIButton.js';
import { GAME_WIDTH, GAME_HEIGHT, CSS } from '../utils/constants.js';
import { drawPanel, addTitle, bodyStyle } from '../utils/helpers.js';

export default class Modal extends Phaser.GameObjects.Container {
    /**
     * @param {object} opts { title, body, width, height, buttonLabel, onClose, image, imageScale }
     */
    constructor(scene, opts = {}) {
        super(scene, 0, 0);
        const w = opts.width ?? 760, h = opts.height ?? 460;
        const cx = GAME_WIDTH / 2, cy = GAME_HEIGHT / 2;

        this.dim = scene.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x2B1B14, 0.55).setInteractive();
        this.box = scene.add.container(cx, cy);
        const g = scene.add.graphics();
        drawPanel(g, -w / 2, -h / 2, w, h, { radius: 30, shadow: 12 });
        this.box.add(g);

        if (opts.title) this.box.add(addTitle(scene, 0, -h / 2 + 52, opts.title, 44));

        let textX = 0;
        if (opts.image) {
            const img = scene.add.image(-w / 2 + 130, 10, opts.image).setScale(opts.imageScale ?? 0.6);
            this.box.add(img);
            scene.tweens.add({ targets: img, y: 0, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
            textX = 110;
        }
        if (opts.body) {
            const t = scene.add.text(textX, opts.title ? 0 : -20, opts.body, bodyStyle(opts.fontSize ?? 22, CSS.brown, {
                bold: true, wrap: w - (opts.image ? 300 : 90), align: opts.align || 'center', lineSpacing: 8
            })).setOrigin(0.5);
            this.box.add(t);
        }

        const btn = new UIButton(scene, 0, h / 2 - 58, opts.buttonLabel ?? 'Got it!', {
            width: 230, height: 68, variant: opts.buttonVariant || 'secondary',
            onClick: () => this.close(opts.onClose)
        });
        this.box.add(btn);
        this.button = btn;

        this.add([this.dim, this.box]);
        this.setDepth(2000);
        scene.add.existing(this);

        this.dim.setAlpha(0);
        this.box.setScale(0.6).setAlpha(0);
        scene.tweens.add({ targets: this.dim, alpha: 1, duration: 200 });
        scene.tweens.add({ targets: this.box, scale: 1, alpha: 1, duration: 380, ease: 'Back.easeOut' });
    }

    close(cb) {
        this.scene.tweens.add({ targets: this.dim, alpha: 0, duration: 180 });
        this.scene.tweens.add({
            targets: this.box, scale: 0.7, alpha: 0, duration: 200, ease: 'Back.easeIn',
            onComplete: () => { this.destroy(); cb?.(); }
        });
    }
}
