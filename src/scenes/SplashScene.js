/**
 * SplashScene.js
 * ------------------------------------------------------------------
 * 01 — Splash screen: animated title, cozy kitchen, chefs waving,
 * floating food, "Start Cooking", "How to Play" and sound settings.
 */
import * as Phaser from 'phaser';
import { SCENES, GAME_WIDTH, GAME_HEIGHT, FONTS, CSS, COLORS } from '../utils/constants.js';
import { goToScene, enterScene, bodyStyle } from '../utils/helpers.js';
import { CHARACTERS } from '../data/characters.js';
import { loadSave } from '../systems/StorageSystem.js';
import { Sound } from '../systems/SoundSystem.js';
import { GameState } from '../systems/GameState.js';
import UIButton from '../components/UIButton.js';
import ChefSprite from '../components/ChefSprite.js';
import Modal from '../components/Modal.js';
import { addTopBar } from '../components/TopBar.js';

export default class SplashScene extends Phaser.Scene {
    constructor() { super(SCENES.SPLASH); }

    create() {
        enterScene(this, 600);
        GameState.resetAll();
        const cx = GAME_WIDTH / 2;

        // Kitchen background (kept still so the screen feels calm)
        this.add.image(cx, GAME_HEIGHT / 2, 'bg-kitchen');

        // Soft light dust floating in the sunbeam
        this.add.particles(0, 0, 'fx-circle', {
            x: { min: 500, max: 1150 }, y: { min: 100, max: 700 },
            scale: { min: 0.05, max: 0.16 }, alpha: { start: 0.7, end: 0 },
            speedY: { min: -12, max: -30 }, speedX: { min: -10, max: 10 },
            lifespan: 5000, frequency: 220, blendMode: 'ADD'
        });

        // Chefs standing on the counter
        const left = new ChefSprite(this, 190, 560, { look: CHARACTERS[0].look, scale: 0.95 });
        const right = new ChefSprite(this, GAME_WIDTH - 190, 560, { look: CHARACTERS[1].look, scale: 0.95 });
        [left, right].forEach((c, i) => {
            c.y = 820;
            this.tweens.add({ targets: c, y: 560, delay: 300 + i * 200, duration: 800, ease: 'Back.easeOut', onComplete: () => c.wave() });
        });
        this.time.addEvent({ delay: 3500, loop: true, callback: () => { Phaser.Utils.Array.GetRandom([left, right]).setExpression('excited', 900).hop(); } });

        this.buildTitle(cx, 170);

        // Buttons
        const start = new UIButton(this, cx, 470, 'Start Cooking', {
            width: 340, height: 86, fontSize: 36, icon: 'play',
            onClick: () => { Sound.unlock(); goToScene(this, SCENES.CHARACTER); }
        });
        start.setScale(0);
        this.tweens.add({ targets: start, scale: 1, delay: 500, duration: 600, ease: 'Back.easeOut', onComplete: () => start.pulse() });

        const help = new UIButton(this, cx, 572, 'How to Play', {
            width: 260, height: 64, variant: 'secondary', icon: 'circle-help', fontSize: 26,
            onClick: () => this.showHelp()
        });
        help.setAlpha(0);
        this.tweens.add({ targets: help, alpha: 1, delay: 700, duration: 500 });

        // Saved progress
        const save = loadSave();
        const bestValues = Object.values(save.best);
        const best = bestValues.length ? Math.max(...bestValues) : 0;
        const stats = this.add.text(cx, 660, `Total coins: ${save.coins}    •    Best score: ${best}/100    •    Dishes cooked: ${save.history.length}`, {
            ...bodyStyle(19, CSS.brown, { bold: true }), backgroundColor: 'rgba(255,246,233,0.85)', padding: { x: 18, y: 8 }
        }).setOrigin(0.5);
        stats.setAlpha(0);
        this.tweens.add({ targets: stats, alpha: 1, delay: 900, duration: 500 });

        addTopBar(this);

        // Keyboard shortcut
        this.input.keyboard?.once('keydown-ENTER', () => { Sound.unlock(); goToScene(this, SCENES.CHARACTER); });
    }

    /** Game title. It stays still (only a quick fade-in when the page opens). */
    buildTitle(cx, y) {
        const shadow = { offsetX: 0, offsetY: 7, color: 'rgba(74,44,29,0.45)', blur: 0, fill: true, stroke: true };
        const line1 = this.add.text(cx, y, 'Little Chef', {
            fontFamily: FONTS.title, fontSize: '92px', fontStyle: 'bold', color: CSS.tomato,
            stroke: '#FFFFFF', strokeThickness: 17, shadow
        }).setOrigin(0.5);
        const line2 = this.add.text(cx, y + 92, 'Adventures', {
            fontFamily: FONTS.title, fontSize: '64px', fontStyle: 'bold', color: CSS.orange,
            stroke: '#FFFFFF', strokeThickness: 12, shadow
        }).setOrigin(0.5);
        // small chef hat badge next to the title
        const hat = this.add.image(cx - line1.width / 2 + 10, y - 62, 'icon-chef-hat').setTint(COLORS.brown).setScale(0.7).setAngle(-15);
        [line1, line2, hat].forEach((t) => {
            t.setAlpha(0);
            this.tweens.add({ targets: t, alpha: 1, duration: 600, delay: 150 });
        });
    }

    showHelp() {
        new Modal(this, {
            title: 'How to Play',
            width: 860, height: 540,
            align: 'left', fontSize: 21,
            body:
                '1.  Choose a chef, or make your own.\n' +
                '2.  Choose a dish (6 dishes to cook!).\n' +
                '3.  Cook in 5 easy steps:\n' +
                '      • Pick: tap the right food from the shelves\n' +
                '      • Chop: tap when the knife is on the dotted line\n' +
                '      • Mix: stir in circles until the bar is green\n' +
                '      • Cook: set the heat, press Hold, then Turn Off when green\n' +
                '      • Plate: put the toppings in the right place\n' +
                '4.  Serve a customer and see how happy they are.\n' +
                '5.  See your score and download your report.'
        });
    }
}
