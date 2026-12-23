/**
 * CookingScene.js
 * ------------------------------------------------------------------
 * 04 + 05 — Interactive cooking gameplay and evaluation.
 *
 * The scene is a "host" for five mini-games (src/scenes/cooking/):
 *   1. IngredientStage – pick the right items from the pantry
 *   2. ChopStage       – timing game with a moving knife
 *   3. MixStage        – stir in circles until the meter is green
 *   4. CookStage       – manage temperature + take it out on time
 *   5. PlateStage      – drag toppings / stack layers
 *
 * It shows the HUD (step tracker, timer, score), the chef with speech
 * bubbles, the instruction popup before each step, and finally the
 * evaluation panel with stars before going to customer selection.
 */
import * as Phaser from 'phaser';
import { SCENES, GAME_WIDTH, GAME_HEIGHT, COLORS, CSS, FONTS, COOKING_STEPS } from '../utils/constants.js';
import { goToScene, enterScene, addTitle, floatText, burst, pick, drawPanel, bodyStyle } from '../utils/helpers.js';
import { getDish } from '../data/dishes.js';
import { GameState } from '../systems/GameState.js';
import { CookingSystem } from '../systems/CookingSystem.js';
import { Sound } from '../systems/SoundSystem.js';
import ChefSprite from '../components/ChefSprite.js';
import SpeechBubble from '../components/SpeechBubble.js';
import ScoreBoard from '../components/ScoreBoard.js';
import CookingTimer from '../components/CookingTimer.js';
import UIButton from '../components/UIButton.js';
import Modal from '../components/Modal.js';
import IngredientStage from './cooking/IngredientStage.js';
import ChopStage from './cooking/ChopStage.js';
import MixStage from './cooking/MixStage.js';
import CookStage from './cooking/CookStage.js';
import PlateStage from './cooking/PlateStage.js';

const STAGES = [IngredientStage, ChopStage, MixStage, CookStage, PlateStage];
const STEP_ICONS = ['shopping-basket', 'slice', 'cooking-pot', 'flame', 'hand-platter'];

const PRAISE = {
    great: ['Perfect!', "Chef's kiss!", 'Nailed it!', 'Amazing work!'],
    good: ['Nice job!', 'Looking good!', 'Well done!'],
    poor: ['Oops... we can do better!', 'Hmm, not quite.', "We'll fix it next time!"]
};

export default class CookingScene extends Phaser.Scene {
    constructor() { super(SCENES.COOKING); }

    create() {
        this.dish = getDish(GameState.dishId);
        if (!this.dish || !GameState.chef) { this.scene.start(SCENES.DISH); return; }
        enterScene(this);
        this.cooking = new CookingSystem(this.dish);
        this.stage = null;

        this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg-counter');
        this.buildHud();

        // Chef in the corner with a speech bubble
        this.chef = new ChefSprite(this, 130, 760, { look: GameState.chef.look, scale: 0.86 }).setDepth(50);
        this.chef.x = -150;
        this.tweens.add({ targets: this.chef, x: 130, duration: 700, ease: 'Back.easeOut' });
        this.bubble = new SpeechBubble(this, 200, 452, { width: 300, tail: 'left', fontSize: 20, depth: 500 });

        this.time.delayedCall(500, () => {
            this.say(`Let's make ${this.dish.name.toLowerCase()}!`, 2200);
            this.showStepIntro();
        });

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => Sound.stopSizzle());
    }

    /* ---------------- HUD ---------------- */

    buildHud() {
        // Home + sound (left)
        new UIButton(this, 44, 44, '', {
            round: true, width: 56, height: 56, variant: 'light', icon: 'house',
            onClick: () => this.confirmQuit()
        }).setDepth(300);
        const snd = new UIButton(this, 112, 44, '', {
            round: true, width: 56, height: 56, variant: 'light', icon: Sound.enabled ? 'volume-2' : 'volume-x',
            onClick: () => { Sound.unlock(); snd.icon.setTexture(Sound.toggleSound() ? 'icon-volume-2' : 'icon-volume-x'); }
        }).setDepth(300);

        // Dish label
        this.add.image(186, 44, `dish-${this.dish.id}`).setDisplaySize(52, 52).setDepth(200);
        this.add.text(218, 44, this.dish.name, { fontFamily: FONTS.title, fontSize: '28px', fontStyle: 'bold', color: CSS.brown, stroke: '#FFFFFF', strokeThickness: 6 }).setOrigin(0, 0.5).setDepth(200);

        // Step tracker
        this.stepChips = [];
        const startX = 410, gap = 116, y = 52;
        const line = this.add.graphics().setDepth(199);
        line.lineStyle(8, COLORS.brown, 0.25).lineBetween(startX, y, startX + gap * 4, y);
        this.progressLine = this.add.graphics().setDepth(199);
        COOKING_STEPS.forEach((step, i) => {
            const c = this.add.container(startX + i * gap, y).setDepth(200);
            const bg = this.add.graphics();
            const icon = this.add.image(0, -2, `icon-${STEP_ICONS[i]}`).setDisplaySize(30, 30);
            const label = this.add.text(0, 38, step.title, { fontFamily: FONTS.title, fontSize: '17px', fontStyle: 'bold', color: CSS.brown }).setOrigin(0.5);
            c.add([bg, icon, label]);
            c.draw = (state) => {
                bg.clear();
                const fill = state === 'done' ? COLORS.teal : state === 'active' ? COLORS.orange : COLORS.cream;
                bg.fillStyle(0x000000, 0.18).fillCircle(0, 4, 27);
                bg.fillStyle(fill, 1).fillCircle(0, 0, 27);
                bg.lineStyle(4, COLORS.brown, 1).strokeCircle(0, 0, 27);
                icon.setTint(state === 'todo' ? COLORS.brownSoft : 0xFFFFFF);
                if (state === 'done') icon.setTexture('icon-check');
            };
            c.draw('todo');
            this.stepChips.push(c);
        });
        this.updateTracker();

        this.timer = new CookingTimer(this, 1022, 44);
        this.score = new ScoreBoard(this, 1180, 44, { width: 150, suffix: '' });
        this.add.text(1180, 84, 'points', { fontFamily: FONTS.body, fontSize: '14px', fontStyle: 'bold', color: CSS.brownSoft }).setOrigin(0.5).setDepth(200);
    }

    updateTracker() {
        const i = this.cooking.stepIndex;
        this.stepChips.forEach((c, k) => {
            c.draw(k < i ? 'done' : k === i ? 'active' : 'todo');
            this.tweens.killTweensOf(c);
            c.setScale(1);
            if (k === i) this.tweens.add({ targets: c, scale: 1.14, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        });
        this.progressLine.clear();
        this.progressLine.lineStyle(8, COLORS.teal, 1).lineBetween(410, 52, 410 + 116 * Math.min(i, 4), 52);
    }

    /* ---------------- Chef ---------------- */

    say(text, hideAfter = 2600) {
        this.bubble.say(text, { hideAfter });
    }

    /** Chef reacts to how well a step went (fraction 0..1). */
    react(fraction, custom) {
        if (fraction >= 0.85) {
            this.chef.setExpression('excited', 1400).hop();
            this.say(custom || pick(PRAISE.great), 1800);
        } else if (fraction >= 0.6) {
            this.chef.setExpression('happy', 1200).wave();
            this.say(custom || pick(PRAISE.good), 1800);
        } else {
            this.chef.setExpression('sad', 1400);
            this.say(custom || pick(PRAISE.poor), 1800);
        }
    }

    /* ---------------- Step flow ---------------- */

    showStepIntro() {
        const i = this.cooking.stepIndex;
        const StageClass = STAGES[i];
        const info = StageClass.intro(this.dish);
        new Modal(this, {
            title: `Step ${i + 1}: ${info.title}`,
            body: info.text,
            image: info.image,
            imageScale: info.imageScale ?? 1,
            width: 820, height: 420, fontSize: 22,
            buttonLabel: "Go!",
            onClose: () => this.startStage()
        });
    }

    startStage() {
        const StageClass = STAGES[this.cooking.stepIndex];
        this.stage = new StageClass(this, this.dish, (scores, meta, mainFraction) => this.finishStage(scores, meta, mainFraction));
        this.stage.start();
        this.cooking.running = true;
    }

    finishStage(scores, meta, mainFraction) {
        this.cooking.running = false;
        this.cooking.completeStep(scores, meta);
        const before = this.score.value;
        const after = this.cooking.livePoints();
        this.react(mainFraction);
        floatText(this, 1186, 120, `+${after - before}`, CSS.teal, 36);
        this.score.setValue(after);
        Sound.ding();

        this.time.delayedCall(1300, () => {
            this.stage.destroy();
            this.stage = null;
            if (this.cooking.isLastStep) {
                this.cooking.stepIndex = COOKING_STEPS.length; // mark all done
                this.updateTracker();
                this.showEvaluation();
            } else {
                this.cooking.nextStep();
                this.updateTracker();
                this.showStepIntro();
            }
        });
    }

    update(time, delta) {
        if (this.paused) return;
        const dt = Math.min(delta, 50) / 1000;
        this.cooking?.tick(dt);
        this.timer?.update(this.cooking?.elapsed || 0);
        this.stage?.update?.(dt);
    }

    /* ---------------- Evaluation ---------------- */

    showEvaluation() {
        const result = this.cooking.finalResult();
        GameState.result = result;
        GameState.timeTaken = this.cooking.elapsed;

        const cx = GAME_WIDTH / 2 + 80, cy = GAME_HEIGHT / 2 + 30;
        const layer = this.add.container(0, 0).setDepth(1500);
        const dim = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x2B1B14, 0).setInteractive();
        layer.add(dim);
        this.tweens.add({ targets: dim, fillAlpha: 0.5, duration: 300 });

        const panel = this.add.container(cx, cy);
        const g = this.add.graphics();
        drawPanel(g, -330, -290, 660, 580, { radius: 34, shadow: 14 });
        panel.add(g);
        // rotating light rays behind the dish
        const rays = this.add.graphics();
        rays.fillStyle(COLORS.yellow, 0.28);
        for (let k = 0; k < 12; k++) {
            const a = (k / 12) * Math.PI * 2;
            rays.fillTriangle(0, 0, Math.cos(a - 0.13) * 210, Math.sin(a - 0.13) * 210, Math.cos(a + 0.13) * 210, Math.sin(a + 0.13) * 210);
        }
        rays.setPosition(0, -95);
        panel.add(rays);
        this.tweens.add({ targets: rays, angle: 360, duration: 12000, repeat: -1 });

        panel.add(addTitle(this, 0, -248, 'Dish Complete!', 46));
        const dishImg = this.add.image(0, -95, `dish-${this.dish.id}`).setScale(0);
        panel.add(dishImg);
        this.tweens.add({ targets: dishImg, scale: 0.5, duration: 700, ease: 'Back.easeOut', delay: 200 });

        // stars
        const stars = [];
        for (let k = 0; k < 3; k++) {
            stars.push(this.add.image(-90 + k * 90, 70 + (k === 1 ? -14 : 0), 'fx-star-empty').setScale(1.15));
        }
        panel.add(stars);

        const scoreText = this.add.text(0, 140, '0 / 100', { fontFamily: FONTS.title, fontSize: '52px', fontStyle: 'bold', color: CSS.tomato, stroke: '#FFFFFF', strokeThickness: 8 }).setOrigin(0.5);
        const gradeText = this.add.text(0, 190, result.grade.label, bodyStyle(26, CSS.brown, { bold: true, align: 'center' })).setOrigin(0.5).setAlpha(0);
        panel.add([scoreText, gradeText]);

        const serve = new UIButton(this, 0, 248, 'Serve a Customer', {
            width: 330, height: 76, fontSize: 30, icon: 'hand-platter', variant: 'secondary',
            onClick: () => goToScene(this, SCENES.CUSTOMER)
        });
        serve.setAlpha(0);
        panel.add(serve);
        layer.add(panel);
        panel.setScale(0.5).setAlpha(0);
        this.tweens.add({ targets: panel, scale: 1, alpha: 1, duration: 500, ease: 'Back.easeOut' });

        // count-up, then stars pop in one by one
        const counter = { v: 0 };
        this.tweens.add({
            targets: counter, v: result.total, delay: 700, duration: 1400, ease: 'Cubic.easeOut',
            onUpdate: () => scoreText.setText(`${Math.round(counter.v)} / 100`),
            onComplete: () => {
                for (let k = 0; k < result.stars; k++) {
                    this.time.delayedCall(k * 320, () => {
                        stars[k].setTexture('fx-star');
                        this.tweens.add({ targets: stars[k], scale: { from: 2, to: 1.15 }, angle: { from: -90, to: 0 }, duration: 420, ease: 'Back.easeOut' });
                        Sound.star(k);
                        burst(this, cx + stars[k].x, cy + stars[k].y, { count: 14, tint: [0xFFC93C, 0xFFFFFF], depth: 1600 });
                    });
                }
                this.time.delayedCall(result.stars * 320 + 200, () => {
                    this.tweens.add({ targets: gradeText, alpha: 1, y: 184, duration: 300 });
                    this.tweens.add({ targets: serve, alpha: 1, duration: 300, onComplete: () => serve.pulse() });
                    if (result.stars >= 2) {
                        Sound.fanfare();
                        this.chef.setExpression('excited').hop(50);
                        burst(this, cx, cy - 95, { texture: 'fx-confetti', count: 60, speedMax: 520, gravity: 600, lifespan: 1600, tint: [0xFF5C8A, 0x4AA3F0, 0xFFC93C, 0x8FD694, 0xFF8A3D], depth: 1600 });
                    } else {
                        this.chef.setExpression(result.stars ? 'happy' : 'sad');
                    }
                });
            }
        });
        Sound.success();
    }

    /** Pause the game and ask before leaving. */
    confirmQuit() {
        if (this.paused) return;
        this.paused = true;
        const modal = new Modal(this, {
            title: 'Leave the kitchen?',
            body: 'Your cooking progress for this dish will be lost.',
            width: 640, height: 320, buttonLabel: 'Yes, quit', buttonVariant: 'danger',
            onClose: () => goToScene(this, SCENES.DISH)
        });
        modal.box.add(new UIButton(this, 270, -112, '', {
            round: true, width: 52, height: 52, variant: 'light', icon: 'x',
            onClick: () => modal.close(() => { this.paused = false; })
        }));
    }
}
