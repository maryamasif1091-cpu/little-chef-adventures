/**
 * MixStage.js — Step 3: mix / stir / knead.
 * ------------------------------------------------------------------
 * Drag the spoon around the bowl in circles (taps also work).
 * The colours blend as you mix and the meter fills up.
 * Stop inside the green zone (75–92%): under-mixing leaves lumps,
 * over-mixing makes it dense.
 * Score → Mixing (15 pts).
 */
import * as Phaser from 'phaser';
import BaseStage, { WX } from './BaseStage.js';
import { COLORS, CSS, FONTS } from '../../utils/constants.js';
import { clamp, burst } from '../../utils/helpers.js';
import { scoreMixing, MIX_PERFECT } from '../../systems/ScoringSystem.js';
import { Sound } from '../../systems/SoundSystem.js';
import UIButton from '../../components/UIButton.js';

const BOWL_Y = 420;
const PER_TURN = 9;      // meter % gained per full circle
const MAX = 120;
const METER = { x: 1110, top: 200, h: 380 };

export default class MixStage extends BaseStage {
    static intro(dish) {
        return {
            title: dish.mix.title,
            image: `mix-${dish.id}-raw`, imageScale: 0.7,
            text: 'Move the spoon in circles inside the bowl.\n\nWhen the bar is GREEN, press Done.\nDo not mix too much!'
        };
    }

    start() {
        const s = this.scene;
        this.progress = 0;
        this.lastAngle = null;
        this.stirring = false;
        this.turnAcc = 0;

        const mixColor = Phaser.Display.Color.HexStringToColor(this.dish.mix.mixed).color;
        this.mixColor = mixColor;

        this.bowl = s.add.image(WX, BOWL_Y, 'bowl').setScale(1.05);
        this.contents = s.add.container(WX, BOWL_Y);
        this.raw = s.add.image(0, 0, `mix-${this.dish.id}-raw`).setScale(1.05);
        this.done = s.add.image(0, 0, `mix-${this.dish.id}-done`).setScale(1.05).setAlpha(0);
        this.contents.add([this.raw, this.done]);
        this.spoon = s.add.image(WX + 60, BOWL_Y - 20, 'spoon').setOrigin(0.5, 0.2).setScale(1.1).setAngle(20);
        this.root.add([this.bowl, this.contents, this.spoon]);

        // circular hint arrow
        this.arrow = s.add.graphics();
        this.arrow.lineStyle(6, 0xFFFFFF, 0.9);
        this.arrow.beginPath(); this.arrow.arc(0, 0, 160, 0.2, Math.PI * 1.6); this.arrow.strokePath();
        this.arrow.fillStyle(0xFFFFFF, 0.9).fillTriangle(160 * Math.cos(Math.PI * 1.6) - 14, 160 * Math.sin(Math.PI * 1.6) + 4, 160 * Math.cos(Math.PI * 1.6) + 16, 160 * Math.sin(Math.PI * 1.6) + 10, 160 * Math.cos(Math.PI * 1.7), 160 * Math.sin(Math.PI * 1.7) - 8);
        this.arrow.setPosition(WX, BOWL_Y);
        this.root.add(this.arrow);
        s.tweens.add({ targets: this.arrow, angle: 360, duration: 2200, repeat: -1 });

        this.buildMeter();
        this.doneBtn = new UIButton(s, METER.x, 650, 'Done!', { width: 170, height: 68, fontSize: 28, variant: 'secondary', icon: 'check', onClick: () => this.finish() });
        this.doneBtn.setEnabled(false);
        this.root.add(this.doneBtn);
        this.hint('Move in circles inside the bowl');

        // Input
        this.hit = s.add.circle(WX, BOWL_Y, 190, 0xFFFFFF, 0.001).setInteractive({ useHandCursor: true });
        this.root.addAt(this.hit, 0);
        this.hit.on('pointerdown', (p) => { this.stirring = true; this.lastAngle = this.angleOf(p); this.addProgress(1.2); });
        this.onMove = (p) => this.move(p);
        this.onUp = () => { this.stirring = false; this.lastAngle = null; };
        s.input.on('pointermove', this.onMove);
        s.input.on('pointerup', this.onUp);
    }

    buildMeter() {
        const s = this.scene;
        const g = s.add.graphics();
        const { x, top, h } = METER;
        const w = 46;
        const yOf = (v) => top + h - (v / MAX) * h;
        g.fillStyle(0x000000, 0.18).fillRoundedRect(x - w / 2, top + 6, w, h, 20);
        g.fillStyle(COLORS.cream, 1).fillRoundedRect(x - w / 2, top, w, h, 20);
        // zones
        g.fillStyle(COLORS.mint, 1).fillRect(x - w / 2 + 4, yOf(MIX_PERFECT[1]), w - 8, yOf(MIX_PERFECT[0]) - yOf(MIX_PERFECT[1]));
        g.fillStyle(COLORS.danger, 0.55).fillRect(x - w / 2 + 4, yOf(MAX) + 4, w - 8, yOf(MIX_PERFECT[1]) - yOf(MAX) - 4);
        g.lineStyle(4, COLORS.brown, 1).strokeRoundedRect(x - w / 2, top, w, h, 20);
        this.fill = s.add.graphics();
        this.marker = s.add.text(x - w / 2 - 8, yOf(0), '▶', { fontFamily: FONTS.body, fontSize: '28px', color: CSS.brown }).setOrigin(1, 0.5);
        this.pct = s.add.text(x, top - 26, '0%', { fontFamily: FONTS.title, fontSize: '26px', fontStyle: 'bold', color: CSS.brown, stroke: '#FFFFFF', strokeThickness: 5 }).setOrigin(0.5);
        const lbl = s.add.text(x + w / 2 + 8, (yOf(MIX_PERFECT[0]) + yOf(MIX_PERFECT[1])) / 2, 'Good', { fontFamily: FONTS.body, fontSize: '15px', fontStyle: 'bold', color: CSS.tealDark }).setOrigin(0, 0.5);
        const over = s.add.text(x + w / 2 + 8, yOf(106), 'Too\nmuch', { fontFamily: FONTS.body, fontSize: '14px', fontStyle: 'bold', color: CSS.tomato }).setOrigin(0, 0.5);
        this.root.add([g, this.fill, this.marker, this.pct, lbl, over]);
        this.yOf = yOf;
    }

    angleOf(p) { return Math.atan2(p.y - BOWL_Y, p.x - WX); }

    move(p) {
        if (!this.stirring || this.finished) return;
        const dx = p.x - WX, dy = p.y - BOWL_Y;
        const r = Math.min(150, Math.hypot(dx, dy));
        const a = this.angleOf(p);
        // spoon follows the pointer (kept inside the bowl)
        this.spoon.setPosition(WX + Math.cos(a) * r, BOWL_Y + Math.sin(a) * r);
        this.spoon.setAngle(Phaser.Math.RadToDeg(a) + 90);
        if (this.lastAngle !== null && r > 30) {
            const delta = Phaser.Math.Angle.Wrap(a - this.lastAngle);
            const amt = Math.abs(delta) / (Math.PI * 2) * PER_TURN;
            this.addProgress(Math.min(amt, 2));
            this.contents.rotation += delta * 0.35;
            this.turnAcc += Math.abs(delta);
            if (this.turnAcc > Math.PI / 2) { this.turnAcc = 0; Sound.stir(); }
            if (Math.random() < 0.04) burst(this.scene, this.spoon.x, this.spoon.y, { texture: 'fx-drop', count: 3, tint: this.mixColor, speedMin: 60, speedMax: 160, scale: 0.6, gravity: 500, depth: 30 });
        }
        this.lastAngle = a;
    }

    addProgress(v) {
        const before = this.progress;
        this.progress = clamp(this.progress + v, 0, MAX);
        if (this.arrow.visible && this.progress > 6) this.scene.tweens.add({ targets: this.arrow, alpha: 0, duration: 400, onComplete: () => this.arrow.setVisible(false) });
        if (before < MIX_PERFECT[0] && this.progress >= MIX_PERFECT[0]) { Sound.ding(); this.scene.say('Just right! Press Done.', 2000); }
        if (before <= MIX_PERFECT[1] && this.progress > MIX_PERFECT[1]) { Sound.miss(); this.scene.chef.setExpression('wow', 1000); this.scene.say('Stop! Too much mixing.', 1800); }
        if (this.progress >= 20 && !this.doneBtn.enabled) this.doneBtn.setEnabled(true);
    }

    update() {
        if (!this.fill) return;
        const p = this.progress;
        this.done.setAlpha(clamp(p / MIX_PERFECT[0], 0, 1));
        // over-mixed batter gets darker/denser
        this.done.setTint(p > MIX_PERFECT[1] ? 0xD8C8B8 : 0xFFFFFF);
        const { x, top, h } = METER;
        const y = this.yOf(p);
        this.fill.clear();
        const col = p > MIX_PERFECT[1] ? COLORS.danger : p >= MIX_PERFECT[0] ? COLORS.teal : COLORS.orange;
        this.fill.fillStyle(col, 0.9).fillRoundedRect(x - 15, y, 30, Math.max(0, top + h - y - 6), 12);
        this.marker.y = Phaser.Math.Linear(this.marker.y, y, 0.3);
        this.pct.setText(`${Math.round(p)}%`);
    }

    finish() {
        if (this.finished) return;
        const s = this.scene;
        s.input.off('pointermove', this.onMove);
        s.input.off('pointerup', this.onUp);
        this.hit.disableInteractive();
        this.doneBtn.setEnabled(false);
        const fraction = scoreMixing(this.progress);
        burst(s, WX, BOWL_Y, { count: 20, tint: [0xFFFFFF, 0xFFC93C] });
        this.complete({ mixing: fraction }, { mixProgress: this.progress }, fraction);
    }

    destroy() {
        this.scene.input.off('pointermove', this.onMove);
        this.scene.input.off('pointerup', this.onUp);
        super.destroy();
    }
}
