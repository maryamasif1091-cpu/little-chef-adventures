/**
 * helpers.js
 * ------------------------------------------------------------------
 * Small reusable functions shared by scenes, components and systems.
 */
import * as Phaser from 'phaser';
import { FONTS, CSS, COLORS, GAME_WIDTH, GAME_HEIGHT } from './constants.js';

/* ---------------- Maths ---------------- */

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const randRange = (min, max) => min + Math.random() * (max - min);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/** Returns a shuffled COPY of an array (Fisher–Yates). */
export function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/** Blend two 0xRRGGBB colours. t = 0 → c1, t = 1 → c2. */
export function lerpColor(c1, c2, t) {
    const a = Phaser.Display.Color.IntegerToColor(c1);
    const b = Phaser.Display.Color.IntegerToColor(c2);
    const r = Phaser.Display.Color.Interpolate.ColorWithColor(a, b, 100, clamp(t, 0, 1) * 100);
    return Phaser.Display.Color.GetColor(r.r, r.g, r.b);
}

/** 0xRRGGBB → '#rrggbb' (for canvas / text). */
export const toCss = (n) => '#' + n.toString(16).padStart(6, '0');

/** Seconds → "m:ss". */
export function formatTime(seconds) {
    const s = Math.max(0, Math.round(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------------- Text styles ---------------- */

/**
 * Builds a Phaser text style using the game's fonts and palette.
 * @param {number} size  font size in px
 * @param {string} color CSS colour
 * @param {object} extra any additional Phaser text style options
 */
export function textStyle(size, color = CSS.brown, extra = {}) {
    return {
        fontFamily: extra.title === false ? FONTS.body : FONTS.title,
        fontSize: `${size}px`,
        color,
        fontStyle: extra.bold === false ? 'normal' : 'bold',
        align: extra.align || 'center',
        ...extra.style
    };
}

/** Body text (Nunito) style. */
export function bodyStyle(size, color = CSS.brown, extra = {}) {
    return {
        fontFamily: FONTS.body,
        fontSize: `${size}px`,
        color,
        fontStyle: extra.bold ? 'bold' : 'normal',
        align: extra.align || 'left',
        lineSpacing: extra.lineSpacing ?? 4,
        wordWrap: extra.wrap ? { width: extra.wrap, useAdvancedWrap: true } : undefined
    };
}

/** Big outlined title text (cartoon style). */
export function addTitle(scene, x, y, text, size = 56, color = CSS.tomato) {
    return scene.add.text(x, y, text, {
        fontFamily: FONTS.title,
        fontSize: `${size}px`,
        fontStyle: 'bold',
        color,
        stroke: CSS.white,
        strokeThickness: Math.round(size / 6),
        shadow: { offsetX: 0, offsetY: 5, color: 'rgba(74,44,29,0.35)', blur: 0, fill: true, stroke: true }
    }).setOrigin(0.5);
}

/* ---------------- Drawing helpers ---------------- */

/**
 * Draws a soft rounded "card" panel into a Graphics object.
 * Used for every panel in the UI so they all look the same.
 */
export function drawPanel(g, x, y, w, h, opts = {}) {
    const r = opts.radius ?? 22;
    const fill = opts.fill ?? COLORS.cream;
    const border = opts.border ?? COLORS.brown;
    const shadow = opts.shadow ?? 8;
    if (shadow) {
        g.fillStyle(COLORS.shadow, 0.18);
        g.fillRoundedRect(x, y + shadow, w, h, r);
    }
    g.fillStyle(fill, opts.alpha ?? 1);
    g.fillRoundedRect(x, y, w, h, r);
    if (opts.highlight !== false) {
        g.fillStyle(0xFFFFFF, 0.35);
        g.fillRoundedRect(x + 8, y + 6, w - 16, Math.min(18, h / 4), { tl: r - 6, tr: r - 6, bl: 6, br: 6 });
    }
    if (border !== null) {
        g.lineStyle(opts.lineWidth ?? 4, border, 1);
        g.strokeRoundedRect(x, y, w, h, r);
    }
    return g;
}

/* ---------------- Scene transitions ---------------- */

/**
 * Smoothly fades the camera out and starts another scene.
 * Guards against double clicks while the fade is running.
 */
export function goToScene(scene, key, data = {}, duration = 380) {
    if (scene.__leaving) return;
    scene.__leaving = true;
    scene.input.enabled = false;
    scene.cameras.main.fadeOut(duration, 255, 240, 220);
    scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        scene.scene.start(key, data);
    });
}

/** Call at the start of every scene's create(): fade-in and reset guards. */
export function enterScene(scene, duration = 380) {
    scene.__leaving = false;
    scene.input.enabled = true;
    scene.cameras.main.fadeIn(duration, 255, 240, 220);
}

/* ---------------- Tween shortcuts ---------------- */

/** Pop an object in (scale 0 → 1 with an elastic bounce). */
export function popIn(scene, target, delay = 0, finalScale = 1) {
    target.setScale(0);
    return scene.tweens.add({
        targets: target, scale: finalScale, delay,
        duration: 520, ease: 'Back.easeOut'
    });
}

/** Floating "+10" style label that rises and fades. */
export function floatText(scene, x, y, text, color = CSS.teal, size = 34) {
    const t = scene.add.text(x, y, text, {
        fontFamily: FONTS.title, fontSize: `${size}px`, fontStyle: 'bold',
        color, stroke: CSS.white, strokeThickness: 6
    }).setOrigin(0.5).setDepth(1000);
    scene.tweens.add({
        targets: t, y: y - 70, alpha: { from: 1, to: 0 }, scale: { from: 0.6, to: 1.15 },
        duration: 1000, ease: 'Cubic.easeOut', onComplete: () => t.destroy()
    });
    return t;
}

/** Quick horizontal shake (used for "wrong" feedback). */
export function shake(scene, target, amount = 10) {
    const x = target.x;
    scene.tweens.add({
        targets: target, x: x + amount, duration: 50, yoyo: true, repeat: 3,
        ease: 'Sine.easeInOut', onComplete: () => { target.x = x; }
    });
}

/** Burst of sparkle / confetti particles at a point. */
export function burst(scene, x, y, opts = {}) {
    const emitter = scene.add.particles(x, y, opts.texture || 'fx-sparkle', {
        speed: { min: opts.speedMin ?? 120, max: opts.speedMax ?? 320 },
        angle: { min: 0, max: 360 },
        scale: { start: opts.scale ?? 0.6, end: 0 },
        alpha: { start: 1, end: 0 },
        rotate: { min: 0, max: 360 },
        lifespan: opts.lifespan ?? 800,
        gravityY: opts.gravity ?? 300,
        tint: opts.tint,
        quantity: opts.count ?? 18,
        emitting: false
    }).setDepth(opts.depth ?? 900);
    emitter.explode(opts.count ?? 18);
    scene.time.delayedCall((opts.lifespan ?? 800) + 200, () => emitter.destroy());
    return emitter;
}

export const CENTER = { x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2 };
