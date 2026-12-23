/**
 * IngredientStage.js — Step 1: pick the right ingredients.
 * ------------------------------------------------------------------
 * The recipe card is shown for a few seconds, then it hides (memory
 * challenge!). Tap the correct items on the pantry shelves to drop
 * them in the basket. Wrong items and "peeks" at the recipe cost points.
 * Score → Ingredient Selection (25 pts).
 */
import * as Phaser from 'phaser';
import BaseStage, { WX } from './BaseStage.js';
import { COLORS, CSS, FONTS } from '../../utils/constants.js';
import { shuffle, drawPanel, bodyStyle, floatText, shake, burst } from '../../utils/helpers.js';
import { INGREDIENT_NAMES } from '../../data/dishes.js';
import { scoreIngredients } from '../../systems/ScoringSystem.js';
import { Sound } from '../../systems/SoundSystem.js';
import UIButton from '../../components/UIButton.js';

const MEMORIZE_TIME = 7;   // seconds the recipe is visible at the start
const TIME_LIMIT = 45;     // seconds to finish picking

export default class IngredientStage extends BaseStage {
    static intro(dish) {
        return {
            title: 'Pick Ingredients',
            image: 'basket', imageScale: 0.75,
            text: `Look at the recipe card. It hides after ${MEMORIZE_TIME} seconds.\n\nThen tap the right food on the shelves.\nWrong food costs points.`
        };
    }

    start() {
        const s = this.scene;
        this.required = [...this.dish.ingredients];
        this.picked = new Set();
        this.wrong = 0;
        this.peeks = 0;
        this.timeLeft = TIME_LIMIT;
        this.memorizeLeft = MEMORIZE_TIME;
        this.hint('Tap the food you need for the recipe');

        this.buildPantry();
        this.buildRecipeCard();
        this.buildBasket();
    }

    buildPantry() {
        const s = this.scene;
        const g = s.add.graphics();
        // pantry cupboard
        drawPanel(g, 340, 180, 900, 372, { fill: 0xF7DDBA, radius: 24, shadow: 10 });
        g.fillStyle(0xE9C79B, 1).fillRoundedRect(356, 196, 868, 340, 16);
        [366, 536].forEach((y) => {
            g.fillStyle(0x000000, 0.15).fillRect(356, y + 4, 868, 14);
            g.fillStyle(0xC98A4B, 1).fillRoundedRect(350, y - 6, 880, 18, 6);
            g.lineStyle(3, COLORS.brown, 1).strokeRoundedRect(350, y - 6, 880, 18, 6);
        });
        this.root.add(g);

        const items = shuffle([...this.required, ...this.dish.decoys]);
        const perRow = Math.ceil(items.length / 2);
        this.itemObjs = items.map((id, i) => {
            const row = Math.floor(i / perRow), col = i % perRow;
            const x = 790 + (col - (perRow - 1) / 2) * 122;
            const y = row === 0 ? 362 : 532;
            const c = s.add.container(x, y);
            const img = s.add.image(0, 0, `ing-${id}`).setOrigin(0.5, 1).setDisplaySize(104, 104);
            const label = s.add.text(0, -118, INGREDIENT_NAMES[id], {
                fontFamily: FONTS.body, fontSize: '14px', fontStyle: 'bold', color: CSS.brown,
                backgroundColor: 'rgba(255,255,255,0.85)', padding: { x: 6, y: 2 }
            }).setOrigin(0.5).setAlpha(0.95);
            c.add([img, label]);
            c.id = id; c.img = img; c.used = false;
            c.setSize(110, 130);
            c.setInteractive(new Phaser.Geom.Rectangle(0, -60, 110, 130), Phaser.Geom.Rectangle.Contains);
            c.input.cursor = 'pointer';
            c.on('pointerover', () => { if (!c.used) s.tweens.add({ targets: img, y: -10, angle: { from: -4, to: 4 }, duration: 180, yoyo: true }); });
            c.on('pointerup', () => this.pickItem(c));
            // drop-in animation
            c.y -= 500; c.setAlpha(0);
            s.tweens.add({ targets: c, y, alpha: 1, delay: 40 * i, duration: 550, ease: 'Bounce.easeOut' });
            this.root.add(c);
            return c;
        });
    }

    buildRecipeCard() {
        const s = this.scene;
        const card = s.add.container(160, 255);
        const g = s.add.graphics();
        drawPanel(g, -140, -132, 280, 268, { fill: 0xFFFFFF, radius: 18 });
        // notebook lines
        g.lineStyle(2, COLORS.sky, 0.5);
        for (let y = -78; y < 110; y += 24) g.lineBetween(-124, y + 12, 124, y + 12);
        g.lineStyle(2, COLORS.tomato, 0.5).lineBetween(-110, -100, -110, 124);
        card.add(g);
        card.add(s.add.text(0, -108, `${this.dish.name} Recipe`, { fontFamily: FONTS.title, fontSize: '24px', fontStyle: 'bold', color: CSS.tomato }).setOrigin(0.5));
        this.lines = this.required.map((id, i) => {
            const t = s.add.text(-100, -80 + i * 24, '', bodyStyle(17, CSS.brown, { bold: true }));
            card.add(t);
            return t;
        });
        // timer bar
        this.barBg = s.add.rectangle(-120, 118, 240, 10, COLORS.brown, 0.2).setOrigin(0, 0.5);
        this.bar = s.add.rectangle(-120, 118, 240, 10, COLORS.orange).setOrigin(0, 0.5);
        card.add([this.barBg, this.bar]);
        this.barLabel = s.add.text(0, 100, '', bodyStyle(13, CSS.brownSoft, { bold: true, align: 'center' })).setOrigin(0.5);
        card.add(this.barLabel);

        // round "peek" button on the card corner (appears once the recipe hides)
        this.peekBtn = new UIButton(s, 290, 128, '', {
            round: true, width: 58, height: 58, variant: 'yellow', icon: 'eye', onClick: () => this.peek()
        });
        this.peekBtn.setVisible(false);
        this.root.add([card, this.peekBtn]);
        this.card = card;
        card.setScale(0);
        s.tweens.add({ targets: card, scale: 1, duration: 500, ease: 'Back.easeOut' });
        this.refreshLines(true);
    }

    buildBasket() {
        const s = this.scene;
        this.basketItems = s.add.container(0, 0);
        this.basket = s.add.image(WX, 640, 'basket').setScale(0.85);
        this.counter = s.add.text(WX, 660, `0 / ${this.required.length}`, {
            fontFamily: FONTS.title, fontSize: '30px', fontStyle: 'bold', color: '#FFFFFF', stroke: CSS.brown, strokeThickness: 6
        }).setOrigin(0.5);
        this.root.add([this.basketItems, this.basket, this.counter]);
    }

    /** Recipe card text: visible names, "???" or ticked items. */
    refreshLines(visible) {
        this.required.forEach((id, i) => {
            const done = this.picked.has(id);
            const name = INGREDIENT_NAMES[id];
            this.lines[i].setText(done ? `✓ ${name}` : visible ? `•  ${name}` : '•  ? ? ? ? ?');
            this.lines[i].setColor(done ? CSS.tealDark : CSS.brown);
        });
    }

    peek() {
        if (this.revealLeft > 0) return;
        this.peeks++;
        this.revealLeft = 2.5;
        this.refreshLines(true);
        floatText(this.scene, 290, 180, 'Peek -1', CSS.tomato, 24);
    }

    pickItem(c) {
        if (c.used || this.finished) return;
        const s = this.scene;
        if (this.required.includes(c.id) && !this.picked.has(c.id)) {
            c.used = true;
            this.picked.add(c.id);
            Sound.pop();
            burst(s, c.x, c.y - 50, { count: 10, tint: [0xFFC93C, 0xFFFFFF], scale: 0.4 });
            // fly into the basket along an arc
            const n = this.picked.size;
            const tx = WX - 80 + ((n * 37) % 160), ty = 612 - (n % 2) * 8;
            const flyer = s.add.image(c.x, c.y - 52, `ing-${c.id}`).setDisplaySize(104, 104);
            this.root.add(flyer);
            c.setVisible(false);
            s.tweens.add({ targets: flyer, x: tx, duration: 520, ease: 'Sine.easeInOut' });
            s.tweens.add({ targets: flyer, y: ty - 160, duration: 260, ease: 'Quad.easeOut', yoyo: false,
                onComplete: () => s.tweens.add({ targets: flyer, y: ty, duration: 260, ease: 'Quad.easeIn' }) });
            s.tweens.add({ targets: flyer, displayWidth: 64, displayHeight: 64, angle: Phaser.Math.Between(-25, 25), duration: 520,
                onComplete: () => {
                    flyer.setOrigin(0.5, 1); flyer.y += 32;
                    this.root.remove(flyer); this.basketItems.add(flyer);
                    s.tweens.add({ targets: this.basket, scaleX: 0.92, scaleY: 0.8, duration: 90, yoyo: true });
                    Sound.drop();
                } });
            this.counter.setText(`${this.picked.size} / ${this.required.length}`);
            this.refreshLines(this.memorizeLeft > 0 || this.revealLeft > 0);
            if (this.picked.size === this.required.length) s.time.delayedCall(700, () => this.finish());
        } else {
            // wrong item
            c.used = true;
            this.wrong++;
            Sound.miss();
            shake(s, c, 8);
            c.img.setTint(0xFF8A8A);
            s.tweens.add({ targets: c, alpha: 0.35, delay: 400, duration: 300 });
            floatText(s, c.x, c.y - 120, 'Not needed!', CSS.tomato, 24);
            s.chef.setExpression('wow', 900);
            const cross = s.add.image(c.x, c.y - 52, 'icon-x').setTint(COLORS.danger).setScale(0.9);
            this.root.add(cross);
        }
    }

    update(dt) {
        if (this.finished || this.timeLeft === undefined) return;
        this.timeLeft -= dt;
        if (this.memorizeLeft > 0) {
            this.memorizeLeft -= dt;
            this.bar.width = 240 * Math.max(0, this.memorizeLeft / MEMORIZE_TIME);
            this.barLabel.setText(`Remember! ${Math.ceil(this.memorizeLeft)}s`);
            if (this.memorizeLeft <= 0) {
                this.refreshLines(false);
                this.peekBtn.setVisible(true).setScale(0);
                this.scene.tweens.add({ targets: this.peekBtn, scale: 1, duration: 300, ease: 'Back.easeOut' });
                this.bar.setFillStyle(COLORS.teal);
                this.scene.say('Card hidden! Tap the eye to look again.', 2400);
            }
        } else {
            if (this.revealLeft > 0) {
                this.revealLeft -= dt;
                if (this.revealLeft <= 0) this.refreshLines(false);
            }
            this.bar.width = 240 * Math.max(0, this.timeLeft / TIME_LIMIT);
            this.barLabel.setText(`Time left: ${Math.max(0, Math.ceil(this.timeLeft))}s`);
            if (this.timeLeft < 10) this.bar.setFillStyle(COLORS.danger);
        }
        if (this.timeLeft <= 0) this.finish();
    }

    finish() {
        if (this.finished) return;
        const fraction = scoreIngredients({ correct: this.picked.size, required: this.required.length, wrong: this.wrong, peeks: this.peeks });
        this.peekBtn.setVisible(false);
        this.complete({ ingredients: fraction }, { wrongIngredients: this.wrong, peeks: this.peeks }, fraction);
    }
}
