/**
 * PlateStage.js — Step 5: plate and decorate.
 * ------------------------------------------------------------------
 * Two plating styles (set per dish in data/dishes.js):
 *  • scatter – drag each topping onto a glowing spot. The closer to the
 *              centre of the spot, the better the presentation score.
 *  • stack   – tap the layers in the right order to build the dish
 *              (burger, pancakes, cupcake). Wrong layers cost points.
 * Score → Food Presentation (10 pts).
 */
import * as Phaser from 'phaser';
import BaseStage from './BaseStage.js';
import { COLORS, CSS, FONTS } from '../../utils/constants.js';
import { shuffle, drawPanel, floatText, shake, burst } from '../../utils/helpers.js';
import { LAYERS } from '../../art/FoodArt.js';
import { scorePresentation } from '../../systems/ScoringSystem.js';
import { Sound } from '../../systems/SoundSystem.js';

const PX = 690, PY = 410;
const SNAP = 72;        // max distance (px) to snap onto a spot
const STACK_S = 1.15;   // scale of stacked layers

export default class PlateStage extends BaseStage {
    static intro(dish) {
        if (dish.plate.mode === 'stack') {
            const order = dish.plate.items.map((k) => LAYERS[k.replace('layer-', '')].name);
            return {
                title: 'Plate It',
                image: `dish-${dish.id}`, imageScale: 0.55,
                text: `Build it from the bottom up.\nTap the pieces in this order:\n\n${order.join('  →  ')}`
            };
        }
        return {
            title: 'Decorate',
            image: `dish-${dish.id}`, imageScale: 0.55,
            text: 'Drag each topping onto a white circle.\n\nDrop it in the middle of the circle for more points.'
        };
    }

    start() {
        this.mistakes = 0;
        this.accuracies = [];
        this.streakWrong = 0;
        const g = this.scene.add.graphics();
        drawPanel(g, 1000, 176, 250, 450, { radius: 24, fill: 0xFFF1DC });
        this.root.add(g);
        this.root.add(this.scene.add.text(1125, 206, this.dish.plate.mode === 'stack' ? 'Tap in order' : 'Toppings', {
            fontFamily: FONTS.title, fontSize: '24px', fontStyle: 'bold', color: CSS.tomato
        }).setOrigin(0.5));
        if (this.dish.plate.mode === 'stack') this.startStack(); else this.startScatter();
    }

    /* ================= scatter mode ================= */

    startScatter() {
        const s = this.scene;
        const plate = this.dish.plate;
        const scale = 1.25;
        this.base = s.add.image(PX, PY, plate.base).setScale(scale);
        this.root.add(this.base);
        this.base.setScale(0);
        s.tweens.add({ targets: this.base, scale, duration: 500, ease: 'Back.easeOut' });

        // glowing target spots
        this.spots = plate.spots.map(([x, y]) => {
            const spot = { x: PX + x * scale, y: PY + y * scale, filled: false };
            const ring = s.add.graphics();
            ring.lineStyle(4, 0xFFFFFF, 1);
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
                ring.beginPath(); ring.arc(0, 0, 30, a, a + Math.PI / 14); ring.strokePath();
            }
            ring.fillStyle(0xFFFFFF, 0.25).fillCircle(0, 0, 26);
            ring.setPosition(spot.x, spot.y);
            s.tweens.add({ targets: ring, scale: 1.15, alpha: 0.6, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
            spot.ring = ring;
            this.root.add(ring);
            return spot;
        });

        // draggable toppings in the tray
        this.pieces = plate.items.map((key, i) => {
            const hx = 1072 + (i % 2) * 106, hy = 280 + Math.floor(i / 2) * 110;
            const p = s.add.image(hx, hy, key).setScale(1.05).setInteractive({ useHandCursor: true, draggable: true });
            p.home = { x: hx, y: hy };
            p.setScale(0);
            s.tweens.add({ targets: p, scale: 1.05, delay: 300 + i * 60, duration: 400, ease: 'Back.easeOut' });
            this.root.add(p);
            return p;
        });

        this.onDragStart = (pointer, obj) => {
            if (!this.pieces.includes(obj) || obj.placed) return;
            this.root.bringToTop(obj);
            s.tweens.add({ targets: obj, scale: 1.3, duration: 120 });
            Sound.pop();
        };
        this.onDrag = (pointer, obj, x, y) => { if (!obj.placed) obj.setPosition(x, y); };
        this.onDragEnd = (pointer, obj) => this.dropPiece(obj);
        s.input.on('dragstart', this.onDragStart);
        s.input.on('drag', this.onDrag);
        s.input.on('dragend', this.onDragEnd);
        this.hint('Drag each topping onto a white circle');
    }

    dropPiece(p) {
        if (p.placed || this.finished) return;
        const s = this.scene;
        let best = null, dist = Infinity;
        this.spots.forEach((sp) => {
            if (sp.filled) return;
            const d = Phaser.Math.Distance.Between(p.x, p.y, sp.x, sp.y);
            if (d < dist) { dist = d; best = sp; }
        });
        if (best && dist <= SNAP) {
            best.filled = true;
            p.placed = true;
            p.disableInteractive();
            const acc = 1 - (dist / SNAP) * 0.5;
            this.accuracies.push(acc);
            s.tweens.add({ targets: p, x: best.x, y: best.y, scale: 0.95, angle: Phaser.Math.Between(-30, 30), duration: 220, ease: 'Back.easeOut' });
            s.tweens.add({ targets: best.ring, alpha: 0, scale: 1.8, duration: 300, onComplete: () => best.ring.destroy() });
            floatText(s, best.x, best.y - 40, acc > 0.85 ? 'Perfect!' : 'Nice!', acc > 0.85 ? CSS.teal : CSS.orange, 24);
            burst(s, best.x, best.y, { count: 8, scale: 0.35, tint: [0xFFFFFF, 0xFFC93C] });
            Sound.drop();
            if (this.spots.every((sp) => sp.filled)) s.time.delayedCall(500, () => this.finish());
        } else {
            const onPlate = Phaser.Math.Distance.Between(p.x, p.y, PX, PY) < 190;
            if (onPlate) { this.mistakes++; Sound.miss(); floatText(s, p.x, p.y - 40, 'Missed!', CSS.tomato, 22); }
            s.tweens.add({ targets: p, x: p.home.x, y: p.home.y, scale: 1.05, duration: 350, ease: 'Back.easeOut' });
        }
    }

    /* ================= stack mode ================= */

    startStack() {
        const s = this.scene;
        const order = this.dish.plate.items;
        this.order = order;
        this.nextIndex = 0;
        this.plate = s.add.image(PX, 590, 'plate').setScale(STACK_S);
        this.root.add(this.plate);
        this.stack = s.add.container(0, 0);
        this.root.add(this.stack);
        this.top = 590 + 13 * STACK_S; // surface of the plate

        const tray = shuffle(order.map((key, i) => ({ key, i })));
        this.trayItems = tray.map(({ key }, i) => {
            const hx = 1072 + (i % 2) * 106, hy = 270 + Math.floor(i / 2) * 112;
            const c = s.add.container(hx, hy);
            const img = s.add.image(0, -8, key);
            const fit = Math.min(100 / img.width, 64 / img.height);
            img.setScale(fit);
            const name = LAYERS[key.replace('layer-', '')].name;
            const lbl = s.add.text(0, 38, name, { fontFamily: FONTS.body, fontSize: '14px', fontStyle: 'bold', color: CSS.brown }).setOrigin(0.5);
            c.add([img, lbl]);
            c.key = key; c.img = img;
            c.setSize(100, 100).setInteractive({ useHandCursor: true });
            c.on('pointerover', () => s.tweens.add({ targets: c, scale: 1.1, duration: 120 }));
            c.on('pointerout', () => s.tweens.add({ targets: c, scale: 1, duration: 120 }));
            c.on('pointerup', () => this.tapLayer(c));
            c.setScale(0);
            s.tweens.add({ targets: c, scale: 1, delay: 250 + i * 60, duration: 380, ease: 'Back.easeOut' });
            this.root.add(c);
            return c;
        });
        this.hint('Tap the pieces in order, from the bottom up');
    }

    tapLayer(c) {
        if (c.used || this.finished) return;
        const s = this.scene;
        const needed = this.order[this.nextIndex];
        if (c.key !== needed) {
            this.mistakes++;
            this.streakWrong++;
            Sound.miss();
            shake(s, c, 8);
            c.img.setTint(0xFF9C9C);
            s.time.delayedCall(350, () => c.img.clearTint());
            if (this.streakWrong >= 2) {
                s.say(`Hint: the ${LAYERS[needed.replace('layer-', '')].name.toLowerCase()} goes next!`, 2200);
            } else {
                s.chef.setExpression('wow', 800);
                s.say('Not this one yet!', 1600);
            }
            return;
        }
        this.streakWrong = 0;
        c.used = true;
        c.disableInteractive();
        s.tweens.add({ targets: c, alpha: 0.25, scale: 0.8, duration: 200 });

        const id = needed.replace('layer-', '');
        const L = LAYERS[id];
        const targetY = this.top + (L.overlap - L.h) * STACK_S;
        const piece = s.add.image(c.x, c.y, needed).setOrigin(0.5, 0).setScale(0.4);
        this.stack.add(piece);
        // drop in from above with a little bounce
        s.tweens.add({ targets: piece, x: PX, duration: 300, ease: 'Sine.easeOut' });
        s.tweens.add({ targets: piece, scale: STACK_S, duration: 300 });
        s.tweens.add({
            targets: piece, y: { from: targetY - 160, to: targetY }, duration: 420, ease: 'Bounce.easeOut',
            onComplete: () => {
                Sound.drop();
                s.tweens.add({ targets: this.stack, scaleY: 0.985, duration: 70, yoyo: true });
            }
        });
        this.top -= L.step * STACK_S;
        this.nextIndex++;
        this.accuracies.push(1);
        if (this.nextIndex >= this.order.length) s.time.delayedCall(700, () => this.finish());
    }

    /* ================= finish ================= */

    finish() {
        if (this.finished) return;
        const s = this.scene;
        s.input.off('dragstart', this.onDragStart);
        s.input.off('drag', this.onDrag);
        s.input.off('dragend', this.onDragEnd);
        const acc = this.accuracies.length ? this.accuracies.reduce((a, b) => a + b, 0) / this.accuracies.length : 0;
        const fraction = scorePresentation({ accuracy: acc, mistakes: this.mistakes });
        burst(s, PX, PY, { count: 30, tint: [0xFFC93C, 0xFF8FA3, 0xFFFFFF], speedMax: 420 });
        Sound.success();
        this.complete({ presentation: fraction }, { platingMistakes: this.mistakes }, fraction);
    }

    destroy() {
        const s = this.scene;
        s.input.off('dragstart', this.onDragStart);
        s.input.off('drag', this.onDrag);
        s.input.off('dragend', this.onDragEnd);
        super.destroy();
    }
}
