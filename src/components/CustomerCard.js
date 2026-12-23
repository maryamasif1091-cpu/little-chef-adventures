/**
 * CustomerCard.js
 * ------------------------------------------------------------------
 * Selection card for a customer: animated avatar, name, personality,
 * favourite dish and today's random mood. Shows a "LOVES THIS DISH!"
 * badge if the dish you cooked is their favourite.
 */
import * as Phaser from 'phaser';
import BaseCard from './BaseCard.js';
import ChefSprite from './ChefSprite.js';
import { textStyle, bodyStyle } from '../utils/helpers.js';
import { CSS, CATEGORY_SHORT } from '../utils/constants.js';
import { getDish } from '../data/dishes.js';

export default class CustomerCard extends BaseCard {
    constructor(scene, x, y, customer, opts = {}) {
        const accent = Phaser.Display.Color.HexStringToColor(customer.shirt).color;
        super(scene, x, y, opts.width ?? 190, opts.height ?? 280, { ...opts, accent });
        this.customer = customer;

        this.sprite = new ChefSprite(scene, 0, 24, { customer, scale: 0.56 });
        this.add(this.sprite);

        this.add(scene.add.text(0, 50, customer.name, textStyle(28, CSS.brown)).setOrigin(0.5));
        this.add(scene.add.text(0, 78, customer.personality, bodyStyle(14, CSS.brownSoft, { bold: true, align: 'center' })).setOrigin(0.5));

        // favourite dish row
        const fav = getDish(customer.favorite);
        const favLabel = scene.add.text(12, 102, `Loves ${fav.name}`, bodyStyle(14, CSS.brown, { bold: true, align: 'center' })).setOrigin(0.5);
        this.add(favLabel);
        this.add(scene.add.image(favLabel.x - favLabel.width / 2 - 16, 102, `dish-${fav.id}`).setDisplaySize(28, 28));

        // today's mood (random every visit)
        if (opts.mood) {
            this.add(scene.add.text(0, 126, `Today: ${CATEGORY_SHORT[opts.mood.focus]}`, {
                ...bodyStyle(13, '#FFFFFF', { bold: true, align: 'center' }), backgroundColor: CSS.teal, padding: { x: 8, y: 2 }
            }).setOrigin(0.5));
        }

        if (opts.isFavorite) {
            const badge = scene.add.text(0, -this.h / 2 + 2, 'LOVES THIS DISH!', {
                ...bodyStyle(14, '#FFFFFF', { bold: true }), backgroundColor: CSS.tomato, padding: { x: 10, y: 4 }
            }).setOrigin(0.5);
            this.add(badge);
            scene.tweens.add({ targets: badge, scale: 1.08, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
    }

    setSelected(on) {
        const changed = on !== this.selected;
        super.setSelected(on);
        if (changed && on) { this.sprite.setExpression('excited', 900); this.sprite.hop(24); }
        return this;
    }
}
