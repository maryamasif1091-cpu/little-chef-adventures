/**
 * CustomCharacterScene.js
 * ------------------------------------------------------------------
 * Build-your-own chef: name, skin tone, hair style & colour, eye colour,
 * outfit colour and an accessory. The live preview updates instantly.
 * The custom chef is saved in LocalStorage and appears on the
 * character selection screen next time.
 */
import * as Phaser from 'phaser';
import { SCENES, GAME_WIDTH, CSS, COLORS } from '../utils/constants.js';
import { goToScene, enterScene, addTitle, bodyStyle, textStyle, drawPanel, pick } from '../utils/helpers.js';
import { SKIN_TONES, HAIR_STYLES, HAIR_COLORS, OUTFIT_COLORS, EYE_COLORS, ACCESSORIES, DEFAULT_CUSTOM_LOOK } from '../data/characters.js';
import { getCustomChef, saveCustomChef } from '../systems/StorageSystem.js';
import { GameState } from '../systems/GameState.js';
import { Sound } from '../systems/SoundSystem.js';
import UIButton from '../components/UIButton.js';
import ChefSprite from '../components/ChefSprite.js';
import { addTopBar } from '../components/TopBar.js';

const RANDOM_NAMES = ['Sunny', 'Pepper', 'Coco', 'Basil', 'Ziggy', 'Maple', 'Kiwi', 'Nova', 'Remy', 'Biscuit', 'Ayaan', 'Zara'];
const hexNum = (h) => Phaser.Display.Color.HexStringToColor(h).color;

export default class CustomCharacterScene extends Phaser.Scene {
    constructor() { super(SCENES.CUSTOM); }

    create() {
        enterScene(this);
        const saved = getCustomChef();
        this.look = { ...(saved?.look || DEFAULT_CUSTOM_LOOK) };
        this.rows = {};

        this.add.image(GAME_WIDTH / 2, 360, 'bg-menu');
        addTitle(this, GAME_WIDTH / 2, 56, 'Create Your Chef', 52);
        new UIButton(this, 60, 44, '', { round: true, width: 56, height: 56, variant: 'light', icon: 'arrow-left', onClick: () => goToScene(this, SCENES.CHARACTER) }).setDepth(300);
        addTopBar(this);

        // Preview pedestal + chef
        const px = 270;
        const ped = this.add.graphics();
        ped.fillStyle(0x000000, 0.15).fillEllipse(px, 628, 300, 70);
        ped.fillStyle(COLORS.teal, 1).fillEllipse(px, 614, 290, 64);
        ped.fillStyle(0xFFFFFF, 0.25).fillEllipse(px, 606, 230, 36);
        ped.lineStyle(4, COLORS.brown, 1).strokeEllipse(px, 614, 290, 64);
        this.preview = new ChefSprite(this, px, 620, { look: this.look, scale: 1.4 });
        this.preview.setScale(0);
        this.tweens.add({ targets: this.preview, scale: 1.4, duration: 700, ease: 'Back.easeOut' });
        this.add.particles(px, 600, 'fx-sparkle', {
            x: { min: -120, max: 120 }, y: { min: -400, max: 0 }, scale: { start: 0.35, end: 0 },
            alpha: { start: 0.9, end: 0 }, lifespan: 1200, frequency: 260, tint: [0xFFC93C, 0xFFFFFF, 0xFF8FA3]
        });

        // Options panel
        const g = this.add.graphics();
        drawPanel(g, 500, 104, 750, 520, { radius: 28 });

        const rowX = 530, ctrlX = 720;
        let y = 150;
        const step = 66;

        // Name
        this.add.text(rowX, y, 'Name', textStyle(24, CSS.brown, { align: 'left' })).setOrigin(0, 0.5);
        this.nameInput = this.add.dom(ctrlX + 150, y).createElement('input', [
            'width:300px', 'height:46px', 'font:700 22px Nunito, Arial, sans-serif', 'color:#4A2C1D',
            'background:#FFFFFF', 'border:4px solid #4A2C1D', 'border-radius:14px', 'padding:0 14px', 'outline:none', 'box-sizing:border-box'
        ].join(';'));
        this.nameInput.node.setAttribute('maxlength', '12');
        this.nameInput.node.setAttribute('placeholder', 'Type a name');
        this.nameInput.node.value = saved?.name || '';
        new UIButton(this, ctrlX + 400, y, 'Random', { width: 140, height: 50, fontSize: 20, variant: 'yellow', icon: 'shuffle', onClick: () => { this.nameInput.node.value = pick(RANDOM_NAMES); } });

        y += step;
        this.swatchRow('skin', 'Skin', SKIN_TONES, rowX, ctrlX, y); y += step;
        this.chipRow('hairStyle', 'Hair', HAIR_STYLES, rowX, ctrlX, y); y += step;
        this.swatchRow('hairColor', 'Hair Color', HAIR_COLORS, rowX, ctrlX, y); y += step;
        this.swatchRow('eyes', 'Eyes', EYE_COLORS, rowX, ctrlX, y); y += step;
        this.swatchRow('outfit', 'Outfit', OUTFIT_COLORS, rowX, ctrlX, y); y += step;
        this.chipRow('accessory', 'Extra', ACCESSORIES, rowX, ctrlX, y);

        new UIButton(this, 640, 672, 'Random Look', { width: 240, height: 66, fontSize: 24, variant: 'secondary', icon: 'sparkles', onClick: () => this.randomize() });
        new UIButton(this, 1000, 672, 'Save & Cook', { width: 280, height: 74, fontSize: 30, icon: 'check', onClick: () => this.save() }).pulse();
    }

    /** Row of colour circles. */
    swatchRow(key, label, colors, rowX, ctrlX, y) {
        this.add.text(rowX, y, label, textStyle(24, CSS.brown, { align: 'left' })).setOrigin(0, 0.5);
        const items = colors.map((col, i) => {
            const c = this.add.container(ctrlX + 26 + i * 64, y);
            const ring = this.add.circle(0, 0, 28, COLORS.orange).setVisible(false);
            const dot = this.add.circle(0, 0, 21, hexNum(col)).setStrokeStyle(4, COLORS.brown);
            c.add([ring, dot]);
            c.setSize(56, 56).setInteractive({ useHandCursor: true });
            c.on('pointerup', () => this.setOption(key, col));
            c.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.12, duration: 120 }));
            c.on('pointerout', () => this.tweens.add({ targets: c, scale: c.ring.visible ? 1.1 : 1, duration: 120 }));
            c.ring = ring; c.value = col;
            return c;
        });
        this.rows[key] = items;
        this.refreshRow(key);
    }

    /** Row of text chips (hair style, accessory). */
    chipRow(key, label, options, rowX, ctrlX, y) {
        this.add.text(rowX, y, label, textStyle(24, CSS.brown, { align: 'left' })).setOrigin(0, 0.5);
        const items = options.map((opt, i) => {
            const c = this.add.container(ctrlX + 42 + i * 86, y);
            const bg = this.add.graphics();
            const t = this.add.text(0, 0, opt.label, bodyStyle(15, CSS.brown, { bold: true, align: 'center' })).setOrigin(0.5);
            c.add([bg, t]);
            c.draw = (on) => {
                bg.clear();
                bg.fillStyle(on ? COLORS.orange : COLORS.white, 1).fillRoundedRect(-40, -21, 80, 42, 14);
                bg.lineStyle(3.5, COLORS.brown, 1).strokeRoundedRect(-40, -21, 80, 42, 14);
                t.setColor(on ? '#FFFFFF' : CSS.brown);
            };
            c.setSize(80, 42).setInteractive({ useHandCursor: true });
            c.on('pointerup', () => this.setOption(key, opt.id));
            c.value = opt.id;
            return c;
        });
        this.rows[key] = items;
        this.refreshRow(key);
    }

    refreshRow(key) {
        this.rows[key].forEach((c) => {
            const on = c.value === this.look[key];
            if (c.ring) { c.ring.setVisible(on); c.setScale(on ? 1.1 : 1); } else c.draw(on);
        });
    }

    setOption(key, value) {
        this.look[key] = value;
        this.refreshRow(key);
        this.preview.setLook(this.look).hop(14);
        Sound.pop();
    }

    randomize() {
        this.look = {
            skin: pick(SKIN_TONES), hairStyle: pick(HAIR_STYLES).id, hairColor: pick(HAIR_COLORS),
            eyes: pick(EYE_COLORS), outfit: pick(OUTFIT_COLORS), accessory: pick(ACCESSORIES).id
        };
        Object.keys(this.rows).forEach((k) => this.refreshRow(k));
        this.preview.setLook(this.look).setExpression('excited', 800).hop(30);
        if (!this.nameInput.node.value) this.nameInput.node.value = pick(RANDOM_NAMES);
    }

    save() {
        const name = (this.nameInput.node.value || '').trim().slice(0, 12) || 'Chef ' + pick(RANDOM_NAMES);
        saveCustomChef({ name, look: { ...this.look } });
        GameState.chef = { id: 'custom', name, title: 'Your Own Chef', look: { ...this.look }, isCustom: true };
        Sound.success();
        this.preview.setExpression('excited').hop(40);
        this.time.delayedCall(450, () => goToScene(this, SCENES.DISH));
    }
}
