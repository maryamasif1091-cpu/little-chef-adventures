/**
 * ChopStage.js — Step 2: chop the ingredients.
 * ------------------------------------------------------------------
 * A knife glides left and right over the ingredient. Tap (or press
 * SPACE) to chop when the blade lines up with a dotted cut line.
 *   Perfect (≤10px) = 100%, Good (≤24px) = 75%, OK (≤40px) = 45%
 *   Anything further is a miss.
 * Score → Food Preparation (20 pts).
 */
import * as Phaser from 'phaser';
import BaseStage, { WX } from './BaseStage.js';
import { COLORS, CSS } from '../../utils/constants.js';
import { floatText, burst } from '../../utils/helpers.js';
import { INGREDIENT_NAMES } from '../../data/dishes.js';
import { scorePreparation } from '../../systems/ScoringSystem.js';
import { Sound } from '../../systems/SoundSystem.js';

const JUICE = {
    tomato: 0xE8443A, onion: 0xE9D3E2, bellPepper: 0x7BC74D, mushroom: 0xF3E3D0,
    garlic: 0xFFFFFF, strawberry: 0xF2414F, banana: 0xFFF3C4, butter: 0xFFE27A
};
const BOARD_Y = 440;
const HALF = 120;           // knife travels from -HALF to +HALF around the centre

export default class ChopStage extends BaseStage {
    static intro(dish) {
        const names = dish.chop.items.map((i) => INGREDIENT_NAMES[i].toLowerCase()).join(' and ');
        return {
            title: 'Chop',
            image: `ing-${dish.chop.items[0]}`, imageScale: 1.2,
            text: `Cut the ${names}.\n\nThe knife moves by itself.\nTap (or press SPACE) when it is on a dotted line.`
        };
    }

    start() {
        const s = this.scene;
        this.items = [...this.dish.chop.items];
        this.itemIndex = 0;
        this.qualities = [];
        this.misses = 0;
        this.t = 0;
        this.busy = false;

        this.board = s.add.image(WX, BOARD_Y + 30, 'board');
        // bowl for chopped pieces
        this.bowl = s.add.image(1160, 600, 'bowl').setScale(0.42);
        this.bowlPieces = s.add.container(0, 0);
        this.root.add([this.board, this.bowl, this.bowlPieces]);
        this.board.setScale(0.6).setAlpha(0);
        s.tweens.add({ targets: this.board, scale: 1, alpha: 1, duration: 400, ease: 'Back.easeOut' });

        this.lineGfx = s.add.graphics();
        this.knife = s.add.image(WX, BOARD_Y - 112, 'knife').setOrigin(0.5, 1).setScale(0.8);
        this.knife.setDepth(20);
        this.root.add([this.lineGfx]);
        this.root.add(this.knife);

        this.hint('Tap when the knife is on a dotted line');
        this.nextItem();

        // Input: tap anywhere on the work area, or SPACE
        this.onTap = (pointer) => { if (pointer.x > 300 && pointer.y > 110) this.chop(); };
        s.input.on('pointerdown', this.onTap);
        this.onKey = () => this.chop();
        s.input.keyboard?.on('keydown-SPACE', this.onKey);
    }

    nextItem() {
        const s = this.scene;
        const id = this.items[this.itemIndex];
        this.currentId = id;
        const n = this.dish.chop.cuts;
        // evenly spaced cut lines across the ingredient
        this.cuts = Array.from({ length: n }, (_, i) => ({ x: -HALF * 0.8 + (i * (HALF * 1.6)) / (n - 1), done: false }));
        this.speed = 2.2 + (this.dish.difficulty - 1) * 0.45 + this.itemIndex * 0.35;

        this.food = s.add.image(WX - 600, BOARD_Y + 30, `ing-${id}`).setDisplaySize(250, 250);
        this.root.addAt(this.food, 3);
        s.tweens.add({ targets: this.food, x: WX, duration: 450, ease: 'Back.easeOut' });
        this.marks = s.add.graphics();
        this.root.addAt(this.marks, 4);
        this.drawLines();
        this.scene.say(`Cut the ${INGREDIENT_NAMES[id].toLowerCase()}!`, 1600);
    }

    drawLines() {
        const g = this.lineGfx;
        g.clear();
        this.cuts.forEach((c) => {
            if (c.done) return;
            const x = WX + c.x;
            for (let y = BOARD_Y - 100; y < BOARD_Y + 150; y += 18) {
                g.lineStyle(4, 0xFFFFFF, 0.95).lineBetween(x, y, x, y + 9);
            }
            g.fillStyle(COLORS.yellow, 1).fillTriangle(x - 10, BOARD_Y - 118, x + 10, BOARD_Y - 118, x, BOARD_Y - 102);
        });
    }

    update(dt) {
        if (this.finished || !this.knife) return;
        if (!this.busy) {
            this.t += dt * this.speed;
            // smooth ping-pong motion (sine wave)
            this.knife.x = WX + Math.sin(this.t) * HALF;
        }
    }

    chop() {
        if (this.busy || this.finished || !this.food) return;
        this.busy = true;
        const s = this.scene;
        const kx = this.knife.x - WX;

        // knife chop animation
        s.tweens.add({
            targets: this.knife, y: BOARD_Y + 112, duration: 90, ease: 'Quad.easeIn', yoyo: true, hold: 40,
            onYoyo: () => this.resolveCut(kx),
            onComplete: () => { this.busy = false; }
        });
    }

    resolveCut(kx) {
        const s = this.scene;
        Sound.chop();
        s.cameras.main.shake(70, 0.003);

        const open = this.cuts.filter((c) => !c.done);
        let best = null, dist = Infinity;
        open.forEach((c) => { const d = Math.abs(c.x - kx); if (d < dist) { dist = d; best = c; } });

        let quality = 0, label = 'Miss!', color = CSS.tomato;
        if (dist <= 10) { quality = 1; label = 'Perfect!'; color = CSS.teal; }
        else if (dist <= 24) { quality = 0.75; label = 'Good!'; color = '#2E8B57'; }
        else if (dist <= 40) { quality = 0.45; label = 'OK'; color = CSS.orange; }

        floatText(s, WX + kx, BOARD_Y - 170, label, color, 32);

        if (!quality) {
            this.misses++;
            Sound.miss();
            this.marks.lineStyle(3, 0x8A5A3B, 0.5).lineBetween(WX + kx, BOARD_Y - 60, WX + kx, BOARD_Y + 110);
            return;
        }
        best.done = true;
        this.qualities.push(quality);
        this.drawLines();

        // cut mark + juice + a slice popping off
        this.marks.lineStyle(4, 0x4A2C1D, 0.7).lineBetween(WX + kx, BOARD_Y - 80, WX + kx, BOARD_Y + 130);
        burst(s, WX + kx, BOARD_Y + 30, { texture: 'fx-drop', count: 10, tint: JUICE[this.currentId] ?? 0xFFFFFF, speedMin: 80, speedMax: 240, scale: 0.7, gravity: 600 });
        const slice = s.add.image(WX + kx, BOARD_Y + 30, `slice-${this.currentId}`).setScale(0.9);
        this.root.add(slice);
        s.tweens.add({ targets: slice, x: WX + kx + Phaser.Math.Between(-60, 60), y: BOARD_Y + 150, angle: Phaser.Math.Between(-90, 90), duration: 350, ease: 'Quad.easeOut' });
        this.slices = this.slices || [];
        this.slices.push(slice);

        if (this.cuts.every((c) => c.done)) s.time.delayedCall(350, () => this.itemDone());
    }

    itemDone() {
        const s = this.scene;
        Sound.whoosh();
        // ingredient + slices slide into the bowl
        const pieces = [this.food, ...(this.slices || [])];
        pieces.forEach((p, i) => {
            s.tweens.add({
                targets: p, x: 1160 + Phaser.Math.Between(-40, 40), y: 590 + Phaser.Math.Between(-16, 10),
                displayWidth: 50, displayHeight: 50, angle: Phaser.Math.Between(-60, 60), delay: i * 50, duration: 500, ease: 'Cubic.easeInOut',
                onComplete: () => { this.root.remove(p); this.bowlPieces.add(p); }
            });
        });
        this.marks.destroy();
        this.slices = [];
        this.food = null;
        this.itemIndex++;
        s.time.delayedCall(700, () => {
            if (this.itemIndex < this.items.length) this.nextItem();
            else this.finish();
        });
    }

    finish() {
        const s = this.scene;
        s.input.off('pointerdown', this.onTap);
        s.input.keyboard?.off('keydown-SPACE', this.onKey);
        s.tweens.add({ targets: this.knife, y: -200, duration: 400, ease: 'Back.easeIn' });
        const fraction = scorePreparation({ qualities: this.qualities, misses: this.misses });
        this.complete({ preparation: fraction }, { chopMisses: this.misses }, fraction);
    }

    destroy() {
        this.scene.input.off('pointerdown', this.onTap);
        this.scene.input.keyboard?.off('keydown-SPACE', this.onKey);
        super.destroy();
    }
}
