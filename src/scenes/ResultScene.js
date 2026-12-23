/**
 * ResultScene.js
 * ------------------------------------------------------------------
 * 08 — Final report: score out of 100 with animated stars and category
 * bars, chef & dish info, time, coins, customer review, strengths,
 * areas for improvement, recommendations and a "Download PDF" button.
 * The round is saved to LocalStorage (coins, best score, history).
 */
import * as Phaser from 'phaser';
import { SCENES, GAME_WIDTH, COLORS, CSS, FONTS } from '../utils/constants.js';
import { goToScene, enterScene, addTitle, bodyStyle, textStyle, drawPanel, formatTime, burst, floatText } from '../utils/helpers.js';
import { getDish } from '../data/dishes.js';
import { CUSTOMERS } from '../data/customers.js';
import { GameState } from '../systems/GameState.js';
import { buildInsights } from '../systems/FeedbackSystem.js';
import { recordRound } from '../systems/StorageSystem.js';
import { downloadReport } from '../systems/ReportSystem.js';
import { textureDataURL, chefTexture } from '../art/ArtFactory.js';
import { Sound } from '../systems/SoundSystem.js';
import ChefSprite from '../components/ChefSprite.js';
import UIButton from '../components/UIButton.js';
import { addTopBar } from '../components/TopBar.js';

export default class ResultScene extends Phaser.Scene {
    constructor() { super(SCENES.RESULT); }

    create() {
        const r = GameState.result;
        if (!r || !GameState.reaction) { this.scene.start(SCENES.SPLASH); return; }
        enterScene(this);
        this.dish = getDish(GameState.dishId);
        this.customer = CUSTOMERS.find((c) => c.id === GameState.customerId);
        this.insights = buildInsights(r);
        const coins = GameState.coinsEarned || r.total + GameState.reaction.tip;

        // Save the round only once (even if this scene restarts)
        if (!GameState.recorded) {
            GameState.recorded = true;
            this.record = recordRound({
                chefName: GameState.chef.name, dishId: this.dish.id, dishName: this.dish.name,
                total: r.total, stars: r.stars, coins, customer: this.customer.name,
                satisfaction: GameState.reaction.satisfaction, time: Math.round(GameState.timeTaken)
            });
        }

        this.add.image(GAME_WIDTH / 2, 360, 'bg-menu');
        addTitle(this, GAME_WIDTH / 2, 50, 'Your Cooking Report', 48);
        addTopBar(this);

        this.buildChefCard(coins);
        this.buildScoreCard(r);
        this.buildReviewCard();
        this.buildButtons();
    }

    /* ---------- left: chef, dish, time, coins ---------- */
    buildChefCard(coins) {
        const g = this.add.graphics();
        drawPanel(g, 30, 96, 330, 520, { radius: 26 });
        const chef = new ChefSprite(this, 120, 330, { look: GameState.chef.look, scale: 0.68, expression: GameState.result.stars >= 2 ? 'excited' : 'happy' });
        chef.setScale(0);
        this.tweens.add({ targets: chef, scale: 0.68, duration: 500, ease: 'Back.easeOut' });
        this.add.image(268, 250, `dish-${this.dish.id}`).setScale(0.42);
        this.add.text(195, 362, `Chef ${GameState.chef.name}`, textStyle(28, CSS.tomato)).setOrigin(0.5);
        this.add.text(195, 396, `cooked ${this.dish.name}`, bodyStyle(19, CSS.brownSoft, { bold: true, align: 'center' })).setOrigin(0.5);

        const rows = [
            ['Time taken', formatTime(GameState.timeTaken)],
            ['Accuracy', `${GameState.result.accuracy}%`],
            ['Customer', this.customer.name],
            ['Points earned', `${coins} coins`]
        ];
        rows.forEach(([k, v], i) => {
            const y = 440 + i * 40;
            this.add.text(56, y, k, bodyStyle(16, CSS.brownSoft, { bold: true })).setOrigin(0, 0.5);
            this.add.text(334, y, v, bodyStyle(18, CSS.brown, { bold: true })).setOrigin(1, 0.5);
            this.add.rectangle(195, y + 20, 280, 2, COLORS.brown, 0.12);
        });

        if (this.record?.isNewBest) {
            const badge = this.add.text(195, 596, '★ NEW BEST SCORE! ★', {
                ...bodyStyle(17, '#FFFFFF', { bold: true }), backgroundColor: CSS.tomato, padding: { x: 12, y: 5 }
            }).setOrigin(0.5);
            this.tweens.add({ targets: badge, scale: 1.06, duration: 600, yoyo: true, repeat: -1 });
        }
    }

    /* ---------- centre: stars, total, category bars ---------- */
    buildScoreCard(r) {
        const cx = 640;
        const g = this.add.graphics();
        drawPanel(g, 380, 96, 520, 520, { radius: 26 });

        const stars = [];
        for (let i = 0; i < 3; i++) stars.push(this.add.image(cx - 80 + i * 80, 150 + (i === 1 ? -10 : 0), 'fx-star-empty').setScale(1.05));
        const total = this.add.text(cx, 236, '0', { fontFamily: FONTS.title, fontSize: '76px', fontStyle: 'bold', color: CSS.tomato, stroke: '#FFFFFF', strokeThickness: 10 }).setOrigin(0.5);
        this.add.text(cx + 78, 252, '/100', textStyle(26, CSS.brownSoft)).setOrigin(0, 0.5);
        this.add.text(cx, 292, `${r.grade.letter}  •  ${r.grade.label}`, textStyle(26, CSS.brown)).setOrigin(0.5);

        const counter = { v: 0 };
        this.tweens.add({
            targets: counter, v: r.total, delay: 300, duration: 1300, ease: 'Cubic.easeOut',
            onUpdate: () => total.setText(Math.round(counter.v)),
            onComplete: () => {
                for (let i = 0; i < r.stars; i++) {
                    this.time.delayedCall(i * 300, () => {
                        stars[i].setTexture('fx-star');
                        this.tweens.add({ targets: stars[i], scale: { from: 1.9, to: 1.05 }, angle: { from: -120, to: 0 }, duration: 450, ease: 'Back.easeOut' });
                        burst(this, stars[i].x, stars[i].y, { count: 12, tint: [0xFFC93C, 0xFFFFFF] });
                        Sound.star(i);
                    });
                }
                if (r.stars === 3) this.time.delayedCall(1000, () => { Sound.fanfare(); burst(this, cx, 200, { texture: 'fx-confetti', count: 70, speedMax: 600, gravity: 700, lifespan: 1800, tint: [0xFF5C8A, 0x4AA3F0, 0xFFC93C, 0x8FD694] }); });
            }
        });

        // category bars
        Object.values(r.categories).forEach((c, i) => {
            const y = 342 + i * 44;
            this.add.text(402, y, c.label, bodyStyle(15, CSS.brown, { bold: true })).setOrigin(0, 0.5);
            const bx = 620, bw = 190;
            const bg = this.add.graphics();
            bg.fillStyle(0xE8D5BF, 1).fillRoundedRect(bx, y - 10, bw, 20, 10);
            const bar = this.add.graphics();
            const col = c.fraction >= 0.85 ? COLORS.teal : c.fraction >= 0.6 ? COLORS.yellow : COLORS.tomato;
            const t = { w: 0 };
            this.tweens.add({
                targets: t, w: bw * c.fraction, delay: 500 + i * 120, duration: 700, ease: 'Cubic.easeOut',
                onUpdate: () => { bar.clear(); if (t.w > 4) bar.fillStyle(col, 1).fillRoundedRect(bx, y - 10, Math.max(20, t.w), 20, 10); }
            });
            this.add.text(880, y, `${c.points}/${c.max}`, textStyle(19, CSS.brown, { align: 'right' })).setOrigin(1, 0.5);
        });
    }

    /* ---------- right: customer review + insights ---------- */
    buildReviewCard() {
        const g = this.add.graphics();
        drawPanel(g, 920, 96, 330, 520, { radius: 26 });
        const face = new ChefSprite(this, 975, 196, { customer: this.customer, scale: 0.3, expression: GameState.reaction.expression });
        face.setDepth(5);
        this.add.text(1012, 128, `${this.customer.name}'s review`, textStyle(21, CSS.brown, { align: 'left' })).setOrigin(0, 0.5);
        for (let i = 0; i < 5; i++) this.add.image(1024 + i * 26, 160, 'fx-heart').setScale(0.4).setTint(i < GameState.reaction.hearts ? 0xFFFFFF : 0xD9C5B0);
        this.add.text(1024 - 10, 184, `Happy: ${GameState.reaction.satisfaction}%`, bodyStyle(14, CSS.tealDark, { bold: true })).setOrigin(0, 0.5);

        // Every block has its own fixed space, so nothing can overlap.
        const block = (text, y, maxLines, size, color, bold = false) => {
            const t = this.add.text(940, y, text, bodyStyle(size, color, { bold, wrap: 292 }));
            t.setMaxLines(maxLines);
            return t;
        };
        block(`"${GameState.reaction.message}"`, 210, 2, 15, CSS.brown, true).setFontStyle('italic bold');

        const section = (title, items, color, top, bottom) => {
            g.lineStyle(2, COLORS.brown, 0.12).lineBetween(940, top - 8, 1230, top - 8);
            this.add.text(940, top, title, bodyStyle(16, color, { bold: true }));
            let y = top + 24;
            items.forEach((item) => {
                if (y > bottom - 18) return;           // no more room → skip
                const t = block(`• ${item}`, y, 2, 14, CSS.brown);
                y += t.height + 4;
            });
        };
        section('Good at', this.insights.strengths.slice(0, 2), CSS.tealDark, 264, 380);
        section('Work on', this.insights.improvements.slice(0, 2), CSS.tomato, 388, 504);
        section('Tip', this.insights.recommendations.slice(0, 2), CSS.orange, 512, 608);
    }

    buildButtons() {
        const y = 664;
        new UIButton(this, 210, y, 'Download PDF', { width: 290, height: 72, fontSize: 26, variant: 'yellow', icon: 'download', onClick: () => this.downloadPdf() });
        new UIButton(this, 530, y, 'Cook Again', { width: 260, height: 72, fontSize: 26, icon: 'rotate-ccw', onClick: () => goToScene(this, SCENES.DISH) });
        new UIButton(this, 820, y, 'Change Chef', { width: 250, height: 72, fontSize: 26, variant: 'secondary', icon: 'chef-hat', onClick: () => goToScene(this, SCENES.CHARACTER) });
        new UIButton(this, 1090, y, 'Main Menu', { width: 240, height: 72, fontSize: 26, variant: 'light', icon: 'house', onClick: () => goToScene(this, SCENES.SPLASH) });
    }

    downloadPdf() {
        try {
            downloadReport({
                chefName: GameState.chef.name,
                chefImage: textureDataURL(this, chefTexture(this, GameState.chef.look, 'happy')),
                dishName: this.dish.name,
                dishImage: textureDataURL(this, `dish-${this.dish.id}`),
                customerName: this.customer.name,
                result: GameState.result,
                reaction: GameState.reaction,
                insights: this.insights,
                timeTaken: GameState.timeTaken,
                coins: GameState.coinsEarned || GameState.result.total
            });
            floatText(this, 210, 600, 'Report saved!', CSS.teal, 28);
            Sound.success();
        } catch (e) {
            console.error(e);
            floatText(this, 210, 600, 'Could not create PDF', CSS.tomato, 24);
        }
    }
}

