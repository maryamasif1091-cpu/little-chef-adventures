/**
 * BootScene.js
 * ------------------------------------------------------------------
 * First scene. Shows a loading bar while it:
 *   1. converts Lucide icons into textures (preload)
 *   2. draws all cartoon art into textures, a few per frame (create)
 * then moves on to the Splash screen.
 */
import * as Phaser from 'phaser';
// Only the icons we use are imported, so the final bundle stays small.
import {
    Volume2, VolumeX, House, Maximize, Minimize, Play, CircleHelp, ArrowLeft, ArrowRight, Download,
    RotateCcw, Shuffle, Check, X, Eye, Plus, Minus, UserPen, ChefHat, Trophy, ShoppingBasket, Slice,
    CookingPot, Flame, UtensilsCrossed, HandPlatter, Sparkles
} from 'lucide';
import { getBootTasks } from '../art/ArtFactory.js';
import { SCENES, GAME_WIDTH, GAME_HEIGHT, COLORS, CSS, FONTS } from '../utils/constants.js';

// Lucide icons used in the UI → texture key 'icon-<name>'
const ICONS = {
    'volume-2': Volume2, 'volume-x': VolumeX, house: House, maximize: Maximize, minimize: Minimize,
    play: Play, 'circle-help': CircleHelp, 'arrow-left': ArrowLeft, 'arrow-right': ArrowRight,
    download: Download, 'rotate-ccw': RotateCcw, shuffle: Shuffle, check: Check, x: X,
    eye: Eye, plus: Plus, minus: Minus, 'user-pen': UserPen, 'chef-hat': ChefHat,
    trophy: Trophy, 'shopping-basket': ShoppingBasket, slice: Slice, 'cooking-pot': CookingPot,
    flame: Flame, 'utensils-crossed': UtensilsCrossed, 'hand-platter': HandPlatter, sparkles: Sparkles
};

/** Lucide icon node → SVG data URI (white strokes, tinted later in Phaser). */
function iconToSvg(node) {
    const [, , children] = node;
    const body = children.map(([tag, attrs]) =>
        `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
}

export default class BootScene extends Phaser.Scene {
    constructor() { super(SCENES.BOOT); }

    preload() {
        this.drawLoader();
        Object.entries(ICONS).forEach(([key, node]) => {
            if (node) this.load.svg(`icon-${key}`, iconToSvg(node), { width: 96, height: 96 });
        });
        this.load.on('progress', (p) => this.setProgress(p * 0.15));
    }

    drawLoader() {
        const cx = GAME_WIDTH / 2, cy = GAME_HEIGHT / 2;
        this.cameras.main.setBackgroundColor(CSS.peach);
        this.add.text(cx, cy - 80, 'Little Chef Adventures', {
            fontFamily: FONTS.title, fontSize: '56px', fontStyle: 'bold', color: CSS.tomato, stroke: '#FFFFFF', strokeThickness: 10
        }).setOrigin(0.5);
        this.status = this.add.text(cx, cy + 70, 'Preheating the oven...', {
            fontFamily: FONTS.body, fontSize: '22px', fontStyle: 'bold', color: CSS.brownSoft
        }).setOrigin(0.5);
        const g = this.add.graphics();
        g.fillStyle(COLORS.brown, 1).fillRoundedRect(cx - 254, cy - 4, 508, 40, 20);
        g.fillStyle(COLORS.cream, 1).fillRoundedRect(cx - 250, cy, 500, 32, 16);
        this.bar = this.add.graphics();
        this.barX = cx - 246; this.barY = cy + 4;
    }

    setProgress(p) {
        this.bar.clear();
        this.bar.fillStyle(COLORS.orange, 1).fillRoundedRect(this.barX, this.barY, Math.max(24, 492 * p), 24, 12);
        this.bar.fillStyle(0xFFFFFF, 0.35).fillRoundedRect(this.barX + 6, this.barY + 3, Math.max(12, 492 * p - 12), 7, 4);
    }

    create() {
        const tasks = getBootTasks(this);
        const total = tasks.length;
        const messages = ['Washing the vegetables...', 'Sharpening the knives...', 'Setting the tables...', 'Calling the customers...'];
        let done = 0;
        // Run a few drawing jobs per frame so the loading bar animates smoothly.
        const runChunk = () => {
            const end = Math.min(total, done + 6);
            for (; done < end; done++) tasks[done]();
            this.setProgress(0.15 + 0.85 * (done / total));
            this.status.setText(messages[Math.min(messages.length - 1, Math.floor((done / total) * messages.length))]);
            if (done < total) this.time.delayedCall(16, runChunk);
            else this.time.delayedCall(250, () => {
                this.cameras.main.fadeOut(300, 255, 240, 220);
                this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(SCENES.SPLASH));
            });
        };
        runChunk();
    }
}
