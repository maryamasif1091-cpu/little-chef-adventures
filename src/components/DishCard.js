/**
 * DishCard.js
 * ------------------------------------------------------------------
 * Selection card with the dish illustration, difficulty and best score.
 */
import BaseCard from './BaseCard.js';
import { textStyle, bodyStyle } from '../utils/helpers.js';
import { CSS } from '../utils/constants.js';

const DIFFICULTY = ['', 'Easy', 'Medium', 'Hard'];

export default class DishCard extends BaseCard {
    constructor(scene, x, y, dish, opts = {}) {
        super(scene, x, y, opts.width ?? 210, opts.height ?? 290, { ...opts, accent: dish.color });
        this.dish = dish;

        this.image = scene.add.image(0, -50, `dish-${dish.id}`).setDisplaySize(160, 160);
        this.add(this.image);
        // gentle floating animation
        scene.tweens.add({ targets: this.image, y: -58, duration: 1400 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        this.add(scene.add.text(0, 54, dish.name, textStyle(30, CSS.brown)).setOrigin(0.5));

        // difficulty stars
        for (let i = 0; i < 3; i++) {
            const s = scene.add.image(-30 + i * 30, 90, i < dish.difficulty ? 'fx-star' : 'fx-star-empty').setScale(0.42);
            this.add(s);
        }
        this.add(scene.add.text(0, 114, DIFFICULTY[dish.difficulty], bodyStyle(15, CSS.brownSoft, { bold: true, align: 'center' })).setOrigin(0.5));

        if (opts.best) {
            const badge = scene.add.text(this.w / 2 - 14, -this.h / 2 + 14, `Best ${opts.best}`, {
                ...bodyStyle(14, '#FFFFFF', { bold: true }), backgroundColor: CSS.teal, padding: { x: 8, y: 3 }
            }).setOrigin(1, 0);
            this.add(badge);
        }
    }

    setSelected(on) {
        const changed = on !== this.selected;
        super.setSelected(on);
        if (changed && on) this.scene.tweens.add({ targets: this.image, angle: { from: -8, to: 0 }, duration: 500, ease: 'Elastic.easeOut' });
        return this;
    }
}
