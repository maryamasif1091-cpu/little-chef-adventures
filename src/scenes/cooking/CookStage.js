/**
 * CookStage.js — Step 4: cook (bake / grill / fry / boil).
 * ------------------------------------------------------------------
 * How it works:
 *  1. Turn the knob (drag it, use + / - or the arrow keys) until the
 *     thermometer is in the green band.
 *  2. Press "Hold Heat" — the heat now stays there (no more jumps).
 *     Before you hold it, random heat jumps can push it out of the band.
 *  3. When the cooking bar becomes green, a "Turn Off Heat" button
 *     appears. Press it before the food burns!
 * Scores → Temperature Management (15) + Cooking Timing (15).
 */
import * as Phaser from 'phaser';
import BaseStage from './BaseStage.js';
import { COLORS, CSS, FONTS } from '../../utils/constants.js';
import { clamp, lerpColor, randRange, floatText, burst } from '../../utils/helpers.js';
import { scoreTemperature, scoreTiming, DONE_PERFECT } from '../../systems/ScoringSystem.js';
import { Sound } from '../../systems/SoundSystem.js';
import UIButton from '../../components/UIButton.js';

const AX = 690, AY = 400;          // appliance centre
const ROOM = 25;                   // starting temperature °C
const GRACE = 4;                   // seconds to heat up before temperature is scored
const DONE_MAX = 130;              // auto-stop (completely burnt)
const BAR = { x: 440, y: 640, w: 500, h: 30 };
const THERMO = { x: 1000, top: 190, h: 330 };
const KNOB = { x: 1160, y: 330, r: 62 };

const VESSEL = {
    pan: { origin: [130 / 380, 135 / 270], ring: 118, food: 0.8 },
    grill: { origin: [146 / 400, 150 / 300], ring: 140, food: 0.85 },
    pot: { origin: [0.5, 0.5], ring: 142, food: 0.9 }
};

export default class CookStage extends BaseStage {
    static intro(dish) {
        const [lo, hi] = dish.cook.target;
        return {
            title: dish.cook.label,
            image: dish.cook.appliance === 'oven' ? 'oven' : dish.cook.appliance, imageScale: 0.5,
            text: `1. Turn the knob until the heat is ${lo}–${hi}°C (green).\n2. Press HOLD HEAT to keep it there.\n3. When the cooking bar is green, press TURN OFF HEAT.`
        };
    }

    start() {
        const s = this.scene;
        const cook = this.dish.cook;
        this.cook = cook;
        this.mid = (cook.target[0] + cook.target[1]) / 2;
        this.knob = 0;
        this.temp = ROOM;
        this.offset = 0;
        this.doneness = 0;
        this.elapsed = 0;
        this.inBand = 0;
        this.scored = 0;
        this.nextSpike = randRange(5, 7);
        this.warnCooldown = 0;
        this.saidReady = false;
        this.time = 0;

        if (cook.appliance === 'oven') this.buildOven(); else this.buildStove(cook.appliance);
        this.buildThermometer();
        this.buildKnob();
        this.buildDoneBar();

        this.steam = s.add.particles(0, 0, 'fx-steam', {
            x: { min: AX - 90, max: AX + 90 }, y: AY - 10, speedY: { min: -40, max: -90 }, speedX: { min: -15, max: 15 },
            scale: { start: 0.35, end: 1.3 }, alpha: { start: 0.5, end: 0 }, lifespan: 1600, frequency: 400, emitting: false
        });
        this.smoke = s.add.particles(0, 0, 'fx-smoke', {
            x: { min: AX - 80, max: AX + 80 }, y: AY - 20, speedY: { min: -50, max: -100 },
            scale: { start: 0.5, end: 1.8 }, alpha: { start: 0.6, end: 0 }, lifespan: 1800, frequency: 160, emitting: false
        });
        this.root.add([this.steam, this.smoke]);

        // "Hold Heat": becomes active when the heat is inside the green band
        this.locked = false;
        this.holdBtn = new UIButton(s, KNOB.x, 556, 'Hold Heat', { width: 200, height: 58, fontSize: 23, variant: 'secondary', icon: 'check', onClick: () => this.toggleHold() });
        this.holdBtn.setEnabled(false);
        // "Turn Off Heat": appears only when the food is ready (green)
        this.takeBtn = new UIButton(s, KNOB.x, 646, 'Turn Off Heat', { width: 210, height: 66, fontSize: 23, variant: 'danger', icon: 'flame', onClick: () => this.finish() });
        this.takeBtn.setVisible(false).setEnabled(false);
        this.root.add([this.holdBtn, this.takeBtn]);
        this.hint(`Set the heat to ${cook.target[0]}–${cook.target[1]}°C, then press Hold`);

        // keyboard support
        this.onKey = (e) => {
            if (this.locked) return;
            if (e.code === 'ArrowUp' || e.code === 'ArrowRight') this.setKnob(this.knob + 0.04);
            if (e.code === 'ArrowDown' || e.code === 'ArrowLeft') this.setKnob(this.knob - 0.04);
        };
        s.input.keyboard?.on('keydown', this.onKey);
        s.say('Turn up the heat!', 1800);
    }

    /* ---------------- building the appliance ---------------- */

    buildOven() {
        const s = this.scene;
        this.oven = s.add.image(AX, AY, 'oven').setScale(1.05);
        // food sits inside the oven window, squashed for perspective
        this.food = s.add.image(AX, AY + 62, `cook-${this.dish.id}`).setDisplaySize(250, 120);
        this.glow = s.add.rectangle(AX, AY + 38, 320, 205, 0xFF8A3D, 0).setBlendMode(Phaser.BlendModes.ADD);
        this.element = s.add.rectangle(AX, AY + 132, 300, 8, 0xFF3B1F, 0);
        this.glass = s.add.image(AX, AY, 'oven-glass').setScale(1.05);
        this.root.add([this.oven, this.food, this.glow, this.element, this.glass]);
    }

    buildStove(type) {
        const s = this.scene;
        const v = VESSEL[type];
        this.burner = s.add.image(AX, AY, 'burner').setScale(1.1);
        this.root.add(this.burner);
        // ring of flames that grows with the heat
        this.flames = [];
        for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            const f = s.add.image(AX + Math.cos(a) * v.ring, AY + Math.sin(a) * v.ring, 'flame')
                .setOrigin(0.5, 1).setRotation(a + Math.PI / 2).setScale(0);
            f.phase = Math.random() * 6;
            this.flames.push(f);
            this.root.add(f);
        }
        this.vessel = s.add.image(AX, AY, type).setOrigin(...v.origin);
        this.food = s.add.image(AX, AY, `cook-${this.dish.id}`).setScale(v.food);
        this.root.add([this.vessel, this.food]);
        if (type === 'pot') {
            this.bubbles = s.add.particles(0, 0, 'fx-bubble', {
                x: { min: AX - 100, max: AX + 100 }, y: { min: AY - 100, max: AY + 100 },
                scale: { start: 0.3, end: 1 }, alpha: { start: 0.9, end: 0 }, lifespan: 700, frequency: 9999
            });
            this.root.add(this.bubbles);
        }
    }

    buildThermometer() {
        const s = this.scene;
        const { x, top, h } = THERMO;
        const g = s.add.graphics();
        const yOf = (t) => top + h - (clamp(t, 0, this.cook.max) / this.cook.max) * h;
        this.tYOf = yOf;
        g.fillStyle(0x000000, 0.18).fillRoundedRect(x - 24, top - 20 + 6, 48, h + 60, 24);
        g.fillStyle(COLORS.white, 1).fillRoundedRect(x - 24, top - 20, 48, h + 60, 24);
        g.lineStyle(4, COLORS.brown, 1).strokeRoundedRect(x - 24, top - 20, 48, h + 60, 24);
        // green target band
        const [lo, hi] = this.cook.target;
        g.fillStyle(COLORS.mint, 1).fillRect(x - 20, yOf(hi), 40, yOf(lo) - yOf(hi));
        // tick marks
        g.lineStyle(2, COLORS.brown, 0.5);
        for (let t = 0; t <= this.cook.max; t += 50) g.lineBetween(x - 20, yOf(t), x - 8, yOf(t));
        // bulb
        g.fillStyle(COLORS.danger, 1).fillCircle(x, top + h + 44, 28);
        g.lineStyle(4, COLORS.brown, 1).strokeCircle(x, top + h + 44, 28);
        this.thermoFill = s.add.graphics();
        const lblStyle = { fontFamily: FONTS.body, fontSize: '15px', fontStyle: 'bold', color: CSS.tealDark };
        const hiT = s.add.text(x - 32, yOf(hi), `${hi}°`, lblStyle).setOrigin(1, 0.5);
        const loT = s.add.text(x - 32, yOf(lo), `${lo}°`, lblStyle).setOrigin(1, 0.5);
        // big temperature readout above the knob
        this.tempText = s.add.text(KNOB.x, 214, `${ROOM}°C`, { fontFamily: FONTS.title, fontSize: '38px', fontStyle: 'bold', color: CSS.brown, stroke: '#FFFFFF', strokeThickness: 7 }).setOrigin(0.5);
        this.root.add([g, this.thermoFill, hiT, loT, this.tempText]);
    }

    buildKnob() {
        const s = this.scene;
        const c = s.add.container(KNOB.x, KNOB.y);
        const base = s.add.graphics();
        base.fillStyle(0x000000, 0.18).fillCircle(0, 8, KNOB.r + 14);
        base.fillStyle(COLORS.tomato, 1).fillCircle(0, 0, KNOB.r + 14);
        base.lineStyle(4, COLORS.brown, 1).strokeCircle(0, 0, KNOB.r + 14);
        // tick marks from -135° to +135°
        for (let i = 0; i <= 10; i++) {
            const a = Phaser.Math.DegToRad(-135 + i * 27 - 90);
            base.lineStyle(3, 0xFFFFFF, 0.9).lineBetween(Math.cos(a) * (KNOB.r + 4), Math.sin(a) * (KNOB.r + 4), Math.cos(a) * (KNOB.r + 11), Math.sin(a) * (KNOB.r + 11));
        }
        this.knobDial = s.add.container(0, 0);
        const dial = s.add.graphics();
        dial.fillStyle(COLORS.cream, 1).fillCircle(0, 0, KNOB.r - 6);
        dial.lineStyle(4, COLORS.brown, 1).strokeCircle(0, 0, KNOB.r - 6);
        dial.fillStyle(0xE6CFB2, 1).fillRoundedRect(-14, -KNOB.r + 4, 28, KNOB.r * 2 - 8, 12);
        dial.lineStyle(3, COLORS.brown, 1).strokeRoundedRect(-14, -KNOB.r + 4, 28, KNOB.r * 2 - 8, 12);
        dial.fillStyle(COLORS.tomato, 1).fillCircle(0, -KNOB.r + 18, 7);
        this.knobDial.add(dial);
        const lbl = s.add.text(0, KNOB.r + 36, 'HEAT', { fontFamily: FONTS.title, fontSize: '20px', fontStyle: 'bold', color: CSS.brown }).setOrigin(0.5);
        c.add([base, this.knobDial, lbl]);
        this.root.add(c);

        const minus = new UIButton(s, KNOB.x - 78, KNOB.y + 140, '', { round: true, width: 58, height: 58, variant: 'light', icon: 'minus', onClick: () => { if (!this.locked) this.setKnob(this.knob - 0.05); } });
        const plus = new UIButton(s, KNOB.x + 78, KNOB.y + 140, '', { round: true, width: 58, height: 58, variant: 'light', icon: 'plus', onClick: () => { if (!this.locked) this.setKnob(this.knob + 0.05); } });
        this.root.add([minus, plus]);
        this.knobParts = [c, minus, plus];

        // drag to rotate
        const hit = s.add.circle(KNOB.x, KNOB.y, KNOB.r + 18, 0xFFFFFF, 0.001).setInteractive({ useHandCursor: true });
        this.root.add(hit);
        hit.on('pointerdown', (p) => { if (this.locked) return; this.dragging = true; this.knobFromPointer(p); });
        this.onMove = (p) => { if (this.dragging) this.knobFromPointer(p); };
        this.onUp = () => { this.dragging = false; };
        s.input.on('pointermove', this.onMove);
        s.input.on('pointerup', this.onUp);
        this.setKnob(0);
    }

    /** Hold Heat ON: the temperature stays steady in the band. Press again to change the heat. */
    toggleHold() {
        const [lo, hi] = this.cook.target;
        this.locked = !this.locked;
        if (this.locked) {
            // keep the current heat (moved inside the band if needed)
            this.lockTemp = clamp(this.T, lo + 2, hi - 2);
            this.offset = 0;
            this.holdBtn.setLabel('Change Heat');
            this.knobParts.forEach((o) => o.setAlpha(0.45));
            Sound.ding();
            floatText(this.scene, KNOB.x, KNOB.y - 40, 'Heat held!', CSS.teal, 26);
            this.scene.say('Great! Now wait for the green bar.', 2200);
            this.hint('Heat is held. Wait for the cooking bar to turn green');
        } else {
            // go back to manual control, knob matches the held heat
            this.temp = this.lockTemp;
            this.setKnob((this.lockTemp - ROOM) / (this.cook.max - ROOM));
            this.holdBtn.setLabel('Hold Heat');
            this.knobParts.forEach((o) => o.setAlpha(1));
            this.hint(`Set the heat to ${lo}–${hi}°C, then press Hold`);
        }
    }

    knobFromPointer(p) {
        let deg = Phaser.Math.RadToDeg(Math.atan2(p.y - KNOB.y, p.x - KNOB.x)) + 90;
        if (deg > 180) deg -= 360;
        if (Math.abs(deg) > 160) return; // ignore the dead zone at the bottom
        this.setKnob((clamp(deg, -135, 135) + 135) / 270);
    }

    setKnob(v) {
        const before = this.knob;
        this.knob = clamp(v, 0, 1);
        this.knobDial.angle = -135 + this.knob * 270;
        if (Math.abs(before - this.knob) > 0.02) Sound.tone?.(300 + this.knob * 500, 0.04, { type: 'square', vol: 0.03 });
    }

    buildDoneBar() {
        const s = this.scene;
        const { x, y, w, h } = BAR;
        const g = s.add.graphics();
        const xOf = (d) => x + (d / DONE_MAX) * w;
        this.dXOf = xOf;
        g.fillStyle(0x000000, 0.2).fillRoundedRect(x, y + 5, w, h, h / 2);
        g.fillStyle(COLORS.cream, 1).fillRoundedRect(x, y, w, h, h / 2);
        g.fillStyle(COLORS.mint, 1).fillRect(xOf(DONE_PERFECT[0]), y + 3, xOf(DONE_PERFECT[1]) - xOf(DONE_PERFECT[0]), h - 6);
        g.fillStyle(COLORS.danger, 0.5).fillRect(xOf(DONE_PERFECT[1]), y + 3, xOf(DONE_MAX) - xOf(DONE_PERFECT[1]) - 10, h - 6);
        g.lineStyle(4, COLORS.brown, 1).strokeRoundedRect(x, y, w, h, h / 2);
        this.doneFill = s.add.graphics();
        this.doneMarker = s.add.triangle(x, y - 12, 0, 0, 22, 0, 11, 16, COLORS.brown);
        const title = s.add.text(x, y - 34, 'COOKING', { fontFamily: FONTS.title, fontSize: '20px', fontStyle: 'bold', color: CSS.brown, stroke: '#FFFFFF', strokeThickness: 5 }).setOrigin(0, 0.5);
        this.stateText = s.add.text(x + w, y - 34, 'Raw', { fontFamily: FONTS.title, fontSize: '22px', fontStyle: 'bold', color: CSS.brownSoft, stroke: '#FFFFFF', strokeThickness: 5 }).setOrigin(1, 0.5);
        const perfect = s.add.text((xOf(DONE_PERFECT[0]) + xOf(DONE_PERFECT[1])) / 2, y + h + 16, 'READY', { fontFamily: FONTS.body, fontSize: '14px', fontStyle: 'bold', color: CSS.tealDark }).setOrigin(0.5);
        this.root.add([g, this.doneFill, this.doneMarker, title, this.stateText, perfect]);
    }

    /* ---------------- simulation ---------------- */

    update(dt) {
        if (this.finished || !this.cook) return;
        const cook = this.cook;
        const [lo, hi] = cook.target;
        this.time += dt;
        this.elapsed += dt;

        // Temperature moves smoothly towards the knob setting
        const setTemp = ROOM + this.knob * (cook.max - ROOM);
        this.temp += (setTemp - this.temp) * Math.min(1, dt * 0.9);
        // Random heat jumps (only when the heat is NOT held)
        this.nextSpike -= dt;
        if (!this.locked && this.nextSpike <= 0 && this.elapsed > GRACE) {
            const dir = Math.random() < 0.5 ? -1 : 1;
            this.offset += dir * randRange(20, 34) * (0.8 + this.dish.difficulty * 0.2);
            this.nextSpike = randRange(3.5, 6) - this.dish.difficulty * 0.4;
            floatText(this.scene, THERMO.x, THERMO.top + 40, dir > 0 ? 'Too hot!' : 'Too cold!', dir > 0 ? CSS.tomato : CSS.teal, 22);
            this.scene.cameras.main.shake(120, 0.002);
        }
        this.offset *= 1 - Math.min(1, dt * 0.35);
        // Held heat stays steady (tiny wobble so it looks alive)
        const T = this.locked ? this.lockTemp + Math.sin(this.time * 3) * 1.2 : this.temp + this.offset;
        this.T = T;

        // Hold button is only usable when the heat is in the green band
        const inBand = T >= lo && T <= hi;
        if (!this.locked && this.holdBtn.enabled !== inBand) {
            this.holdBtn.setEnabled(inBand);
            if (inBand && !this.saidHold) { this.saidHold = true; this.scene.say('Good heat! Press Hold Heat.', 2000); }
        }

        if (this.elapsed > GRACE) {
            this.scored += dt;
            if (T >= lo && T <= hi) this.inBand += dt;
        }

        // Doneness: hotter = faster
        const heat = Math.pow(clamp((T - 50) / (this.mid - 50), 0, 2.5), 1.15);
        this.doneness = Math.min(DONE_MAX, this.doneness + (100 / cook.baseTime) * heat * dt);
        // Turn Off button appears when the food reaches the green zone
        if (this.doneness >= DONE_PERFECT[0] && !this.takeBtn.visible) {
            this.takeBtn.setVisible(true).setEnabled(true).setScale(0);
            this.scene.tweens.add({ targets: this.takeBtn, scale: 1, duration: 350, ease: 'Back.easeOut', onComplete: () => this.takeBtn.pulse() });
        }

        this.updateVisuals(T, heat, lo, hi);
        this.chefWarnings(T, lo, hi, dt);
        if (this.doneness >= DONE_MAX) this.finish();
    }

    updateVisuals(T, heat, lo, hi) {
        const s = this.scene;
        const d = this.doneness;
        const flick = 0.85 + Math.sin(this.time * 18) * 0.08 + Math.random() * 0.07;

        // food colour: raw → golden → burnt
        const soft = ['pasta', 'biryani'].includes(this.dish.id); // boiled food browns less
        const golden = soft ? 0xFFEFC2 : 0xF0B060;
        const burnt = soft ? 0xC9A66B : 0x4A2C1D;
        const tint = d <= 90 ? lerpColor(0xFFFFFF, golden, d / 90) : lerpColor(golden, burnt, (d - 92) / 38);
        this.food.setTint(tint);

        if (this.oven) {
            this.glow.setFillStyle(0xFF8A3D, clamp(heat * 0.22, 0, 0.5) * flick);
            this.element.setFillStyle(0xFF3B1F, clamp(heat * 0.5, 0, 1));
        }
        if (this.flames) {
            const fs = clamp(T / this.cook.max, 0, 1.2) * 1.1;
            this.flames.forEach((f) => f.setScale(fs * (0.8 + Math.sin(this.time * 14 + f.phase) * 0.2), fs * (0.85 + Math.sin(this.time * 11 + f.phase) * 0.25)));
        }
        if (this.bubbles) {
            const rate = T > 70 ? clamp(400 - (T - 70) * 9, 30, 400) : 99999;
            this.bubbles.frequency = rate;
            if (T > 90 && Math.random() < 0.05) Sound.bubble();
        } else {
            Sound.setSizzle(clamp(heat, 0, 1.5) * 0.7);
        }
        // food "breathes" a little while cooking
        const baseScale = this.oven ? null : this.food.scale;
        if (baseScale !== null) this.food.rotation = Math.sin(this.time * 2) * 0.02;

        // steam & smoke
        this.steam.emitting = d > 25;
        this.steam.frequency = clamp(500 - d * 4, 90, 500);
        this.smoke.emitting = d > DONE_PERFECT[1] + 4;

        // thermometer
        const { x } = THERMO;
        const y = this.tYOf(T);
        const bottom = THERMO.top + THERMO.h + 30;
        this.thermoFill.clear();
        this.thermoFill.fillStyle(COLORS.danger, 1).fillRoundedRect(x - 9, y, 18, Math.max(0, bottom - y), 9);
        this.tempText.setText(`${Math.round(T)}°C`);
        this.tempText.setColor(T >= lo && T <= hi ? CSS.tealDark : T > hi ? CSS.tomato : CSS.brown);

        // doneness bar
        const dx = this.dXOf(d);
        this.doneFill.clear();
        const col = d > DONE_PERFECT[1] ? COLORS.danger : d >= DONE_PERFECT[0] ? COLORS.teal : COLORS.orange;
        this.doneFill.fillStyle(col, 1).fillRoundedRect(BAR.x + 4, BAR.y + 6, Math.max(10, dx - BAR.x - 8), BAR.h - 12, 8);
        this.doneMarker.x = dx - 11;
        let state = 'Not cooked';
        if (d > 15) state = 'Cooking...';
        if (d >= DONE_PERFECT[0]) state = 'Ready!';
        if (d > DONE_PERFECT[1]) state = 'Too long!';
        if (d > 115) state = 'Burning!';
        if (state !== this.stateText.text) {
            this.stateText.setText(state);
            this.stateText.setColor(state === 'Ready!' ? CSS.tealDark : d > DONE_PERFECT[1] ? CSS.tomato : CSS.brownSoft);
            s.tweens.add({ targets: this.stateText, scale: { from: 1.3, to: 1 }, duration: 250 });
        }
    }

    chefWarnings(T, lo, hi, dt) {
        this.warnCooldown -= dt;
        const s = this.scene;
        if (!this.saidReady && this.doneness >= DONE_PERFECT[0]) {
            this.saidReady = true; Sound.ding();
            s.chef.setExpression('excited', 1200); s.say("It's ready! Turn off the heat!", 2200);
            this.hint('Ready! Press Turn Off Heat now');
            return;
        }
        if (this.warnCooldown > 0) return;
        if (this.doneness > DONE_PERFECT[1] + 3) { s.chef.setExpression('wow', 1500); s.say("It's burning! Turn it off!", 1500); this.warnCooldown = 3; }
        else if (T > hi + 15) { s.chef.setExpression('wow', 1200); s.say('Too hot! Turn it down.', 1600); this.warnCooldown = 3.5; }
        else if (T < lo - 30 && this.elapsed > GRACE) { s.say('Turn up the heat!', 1600); this.warnCooldown = 3.5; }
    }

    finish() {
        if (this.finished) return;
        const s = this.scene;
        Sound.stopSizzle();
        s.input.off('pointermove', this.onMove);
        s.input.off('pointerup', this.onUp);
        s.input.keyboard?.off('keydown', this.onKey);
        this.takeBtn.setEnabled(false);
        this.holdBtn.setEnabled(false);
        this.steam.emitting = false;
        // lift the food out
        s.tweens.add({ targets: this.food, y: this.food.y - 60, scaleX: this.food.scaleX * 1.1, scaleY: this.food.scaleY * 1.1, duration: 400, ease: 'Back.easeOut' });
        burst(s, AX, AY, { count: 16, tint: [0xFFFFFF, 0xFFC93C] });

        const temperature = this.scored > 0 ? scoreTemperature(this.inBand, this.scored) : 0;
        const timing = scoreTiming(this.doneness);
        this.complete(
            { temperature, timing },
            { doneness: this.doneness, tempInBand: temperature },
            (temperature + timing) / 2
        );
    }

    destroy() {
        Sound.stopSizzle();
        this.scene.input.off('pointermove', this.onMove);
        this.scene.input.off('pointerup', this.onUp);
        this.scene.input.keyboard?.off('keydown', this.onKey);
        super.destroy();
    }
}
