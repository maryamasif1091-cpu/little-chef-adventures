/**
 * CharacterCard.js
 * ------------------------------------------------------------------
 * Selection card showing an animated chef, their name and title.
 */
import BaseCard from './BaseCard.js';
import ChefSprite from './ChefSprite.js';
import { textStyle, bodyStyle } from '../utils/helpers.js';
import { CSS } from '../utils/constants.js';
import * as Phaser from 'phaser';

export default class CharacterCard extends BaseCard {
    constructor(scene, x, y, chef, opts = {}) {
        const accent = Phaser.Display.Color.HexStringToColor(chef.look.outfit).color;
        super(scene, x, y, opts.width ?? 200, opts.height ?? 300, { ...opts, accent });
        this.chef = chef;

        this.sprite = new ChefSprite(scene, 0, 40, { look: chef.look, scale: 0.68 });
        this.add(this.sprite);

        this.nameText = scene.add.text(0, 70, chef.name, textStyle(30, CSS.brown)).setOrigin(0.5);
        this.titleText = scene.add.text(0, 104, chef.title || '', bodyStyle(16, CSS.brownSoft, { bold: true, align: 'center' })).setOrigin(0.5);
        this.add([this.nameText, this.titleText]);
    }

    setSelected(on) {
        const changed = on !== this.selected;
        super.setSelected(on);
        if (changed && on) { this.sprite.setExpression('excited', 900); this.sprite.hop(); }
        return this;
    }
}
