/**
 * DeliveryScene.js
 * ------------------------------------------------------------------
 * 07 — Food delivery: the chef walks into the dining room carrying the
 * dish under a silver cloche, serves it, the customer takes three bites
 * and reacts (face, hearts, speech bubble, satisfaction meter, tip).
 */
import * as Phaser from 'phaser';
import { SCENES, GAME_WIDTH, COLORS, CSS, FONTS } from '../utils/constants.js';
import { goToScene, enterScene, floatText, burst, drawPanel, textStyle } from '../utils/helpers.js';
import { CUSTOMERS } from '../data/customers.js';
import { getDish } from '../data/dishes.js';
import { GameState } from '../systems/GameState.js';
import { customerReaction } from '../systems/FeedbackSystem.js';
import { Sound } from '../systems/SoundSystem.js';
import ChefSprite from '../components/ChefSprite.js';
import SpeechBubble from '../components/SpeechBubble.js';
import ScoreBoard from '../components/ScoreBoard.js';
import UIButton from '../components/UIButton.js';
import { addTopBar } from '../components/TopBar.js';

const CUST_X = 860, TABLE_Y = 618, DISH_Y = 528;

export default class DeliveryScene extends Phaser.Scene {
    constructor() { super(SCENES.DELIVERY); }

    create() {
        this.customer = CUSTOMERS.find((c) => c.id === GameState.customerId);
        this.dish = getDish(GameState.dishId);
        if (!this.customer || !GameState.result) { this.scene.start(SCENES.DISH); return; }
        enterScene(this);
        this.reaction = customerReaction(this.customer, this.dish.id, GameState.result, GameState.customerMood?.focus);
        GameState.reaction = this.reaction;

        this.add.image(GAME_WIDTH / 2, 360, 'bg-dining');
        addTopBar(this);
        this.coins = new ScoreBoard(this, 120, 44, { icon: 'fx-coin', suffix: '', value: 0, width: 170 });

        // Customer waiting at the table
        this.cust = new ChefSprite(this, CUST_X, 610, { customer: this.customer, scale: 1.12 });
        this.add.image(CUST_X, TABLE_Y, 'table').setScale(0.82);
        this.bubble = new SpeechBubble(this, CUST_X + 170, 190, { width: 400, tail: 'left', fontSize: 22 });
        this.time.delayedCall(500, () => {
            this.bubble.say(`I'm so hungry! What's for dinner?`, { hideAfter: 1600 });
            this.cust.wave();
        });

        // Chef walks in with the covered dish
        this.chef = new ChefSprite(this, -180, 700, { look: GameState.chef.look, scale: 1.0 });
        this.tray = this.add.container(0, 0);
        this.dishImg = this.add.image(0, 0, `dish-${this.dish.id}`).setScale(0.42);
        this.cloche = this.add.image(0, -18, 'cloche').setScale(0.62);
        this.tray.add([this.dishImg, this.cloche]);
        this.tray.setPosition(-180 + 90, 560);
        this.time.delayedCall(1300, () => this.walkIn());
    }

    walkIn() {
        Sound.whoosh();
        this.chef.walkTo(500, 1600, () => this.serve());
        this.tweens.add({ targets: this.tray, x: 590, duration: 1600, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: this.tray, y: 548, duration: 160, yoyo: true, repeat: 4 });
    }

    serve() {
        this.chef.setExpression('excited', 1600);
        this.bubbleChef = new SpeechBubble(this, 470, 300, { width: 300, tail: 'left', fontSize: 21 });
        this.bubbleChef.say(`Your ${this.dish.name.toLowerCase()} is served!`, { hideAfter: 1200 });
        // place the dish on the table
        this.tweens.add({
            targets: this.tray, x: CUST_X, y: DISH_Y, duration: 600, ease: 'Cubic.easeInOut',
            onComplete: () => {
                Sound.drop();
                this.time.delayedCall(400, () => this.reveal());
            }
        });
        this.tweens.add({ targets: this.tray, scale: 1.1, duration: 600 });
    }

    reveal() {
        Sound.whoosh();
        this.tweens.add({ targets: this.cloche, y: -220, alpha: 0, angle: 20, duration: 600, ease: 'Back.easeIn' });
        burst(this, CUST_X, DISH_Y - 10, { count: 24, tint: [0xFFFFFF, 0xFFC93C], gravity: 100 });
        this.add.particles(CUST_X, DISH_Y - 30, 'fx-steam', {
            x: { min: -50, max: 50 }, speedY: { min: -30, max: -60 }, scale: { start: 0.25, end: 0.9 },
            alpha: { start: 0.45, end: 0 }, lifespan: 1500, frequency: 260, duration: 4000
        });
        this.cust.setExpression('wow');
        this.time.delayedCall(900, () => this.eat(0));
    }

    eat(n) {
        if (n >= 3) { this.time.delayedCall(500, () => this.react()); return; }
        this.cust.setExpression('chew');
        Sound.eat();
        this.tweens.add({ targets: this.cust.body, y: 10, duration: 120, yoyo: true, repeat: 1 });
        this.tweens.add({ targets: this.dishImg, scale: this.dishImg.scale * 0.78, duration: 300, ease: 'Back.easeIn' });
        burst(this, CUST_X, DISH_Y - 20, { texture: 'fx-crumb', count: 10, tint: [this.dish.color, 0xF0B45E], speedMin: 60, speedMax: 200, gravity: 500, scale: 0.8 });
        floatText(this, CUST_X + (n - 1) * 70, 300, ['Nom!', 'Munch!', 'Yum!'][n], CSS.orange, 30);
        this.time.delayedCall(800, () => this.eat(n + 1));
    }

    react() {
        const r = this.reaction;
        this.tweens.add({ targets: this.dishImg, scale: 0, alpha: 0, duration: 300 });
        this.cust.setExpression(r.expression);
        if (r.tier === 'excellent' || r.tier === 'good') {
            this.cust.hop(40);
            Sound.success();
            const hearts = this.add.particles(CUST_X, 330, 'fx-heart', {
                speedY: { min: -120, max: -220 }, speedX: { min: -120, max: 120 }, scale: { start: 0.8, end: 0.2 },
                alpha: { start: 1, end: 0 }, lifespan: 1600, quantity: 2, frequency: 120, duration: 1400
            });
            hearts.setDepth(50);
        } else {
            Sound.fail();
        }
        const text = r.comment ? `${r.message} ${r.comment}` : r.message;
        this.bubble.say(text);
        this.chef.setExpression(r.tier === 'poor' ? 'sad' : 'excited');
        this.time.delayedCall(900, () => this.showSatisfaction());
    }

    showSatisfaction() {
        const r = this.reaction;
        const panel = this.add.container(250, 250);
        const g = this.add.graphics();
        drawPanel(g, -200, -110, 400, 220, { radius: 26 });
        panel.add(g);
        panel.add(this.add.text(0, -80, 'Customer Satisfaction', textStyle(24, CSS.brown)).setOrigin(0.5));
        // hearts row
        const hearts = [];
        for (let i = 0; i < 5; i++) {
            const h = this.add.image(-120 + i * 60, -26, 'fx-heart').setScale(0.75).setTint(0xD9C5B0);
            hearts.push(h); panel.add(h);
        }
        // bar
        const barBg = this.add.graphics();
        barBg.fillStyle(0xE8D5BF, 1).fillRoundedRect(-160, 20, 320, 26, 13);
        barBg.lineStyle(3, COLORS.brown, 1).strokeRoundedRect(-160, 20, 320, 26, 13);
        const bar = this.add.graphics();
        const pct = this.add.text(0, 76, '0%', { fontFamily: FONTS.title, fontSize: '34px', fontStyle: 'bold', color: CSS.tealDark }).setOrigin(0.5);
        panel.add([barBg, bar, pct]);
        panel.setScale(0);
        this.tweens.add({ targets: panel, scale: 1, duration: 450, ease: 'Back.easeOut' });

        const counter = { v: 0 };
        this.tweens.add({
            targets: counter, v: r.satisfaction, delay: 400, duration: 1200, ease: 'Cubic.easeOut',
            onUpdate: () => {
                const v = counter.v;
                bar.clear();
                const col = v >= 70 ? COLORS.teal : v >= 50 ? COLORS.yellow : COLORS.tomato;
                bar.fillStyle(col, 1).fillRoundedRect(-157, 23, Math.max(14, 314 * v / 100), 20, 10);
                pct.setText(`${Math.round(v)}%`);
            },
            onComplete: () => {
                for (let i = 0; i < r.hearts; i++) {
                    this.time.delayedCall(i * 150, () => {
                        hearts[i].clearTint();
                        this.tweens.add({ targets: hearts[i], scale: { from: 1.2, to: 0.75 }, duration: 300, ease: 'Back.easeOut' });
                        Sound.star(i);
                    });
                }
                this.time.delayedCall(r.hearts * 150 + 300, () => this.giveCoins());
            }
        });
    }

    giveCoins() {
        const earned = GameState.result.total + this.reaction.tip;
        GameState.coinsEarned = earned;
        floatText(this, CUST_X, 250, `+${this.reaction.tip} tip!`, CSS.yellow, 34);
        // coins fly to the counter
        for (let i = 0; i < 10; i++) {
            const c = this.add.image(CUST_X + Phaser.Math.Between(-60, 60), 420, 'fx-coin').setScale(0.8).setDepth(400);
            this.tweens.add({
                targets: c, x: 64, y: 44, scale: 0.4, delay: i * 70, duration: 700, ease: 'Cubic.easeIn',
                onComplete: () => { c.destroy(); Sound.coin(); }
            });
        }
        this.time.delayedCall(900, () => this.coins.setValue(earned));
        this.time.delayedCall(1500, () => {
            const btn = new UIButton(this, 250, 430, 'See My Report', {
                width: 300, height: 80, fontSize: 30, icon: 'trophy',
                onClick: () => goToScene(this, SCENES.RESULT)
            });
            btn.setScale(0);
            this.tweens.add({ targets: btn, scale: 1, duration: 450, ease: 'Back.easeOut', onComplete: () => btn.pulse() });
        });
    }
}
