/**
 * CustomerScene.js
 * ------------------------------------------------------------------
 * 06 — Customer selection.
 * The customers are different every time you come here:
 *   - they stand in a new random order
 *   - each one gets a random mood (what they care about today)
 *   - a random customer is selected first
 * The "New Customers" button shuffles them again.
 * Serving a customer their favourite dish gives a bonus.
 */
import * as Phaser from 'phaser';
import { SCENES, GAME_WIDTH, CSS, CATEGORY_LABELS } from '../utils/constants.js';
import { goToScene, enterScene, addTitle, bodyStyle, textStyle, drawPanel, shuffle, pick } from '../utils/helpers.js';
import { CUSTOMERS, MOODS } from '../data/customers.js';
import { getDish } from '../data/dishes.js';
import { GameState } from '../systems/GameState.js';
import { Sound } from '../systems/SoundSystem.js';
import CustomerCard from '../components/CustomerCard.js';
import UIButton from '../components/UIButton.js';
import { addTopBar } from '../components/TopBar.js';

const CARD_Y = 320;

export default class CustomerScene extends Phaser.Scene {
    constructor() { super(SCENES.CUSTOMER); }

    create() {
        if (!GameState.result) { this.scene.start(SCENES.DISH); return; }
        enterScene(this);
        const cx = GAME_WIDTH / 2;
        this.dish = getDish(GameState.dishId);

        // Same clean menu background as the other selection screens
        this.add.image(cx, 360, 'bg-menu');
        addTitle(this, cx, 58, 'Who Will You Serve?', 52);
        this.add.text(cx, 106, 'Customers change every time. Pick one!', bodyStyle(20, CSS.brownSoft, { bold: true, align: 'center' })).setOrigin(0.5);
        addTopBar(this, { home: true });

        this.cards = [];
        this.buildBottomPanel();
        this.dealCustomers(true);
    }

    /** Puts the customers on screen in a random order with random moods. */
    dealCustomers(first = false) {
        // remove old cards (fly away)
        this.cards.forEach((c, i) => this.tweens.add({ targets: c, y: -300, delay: i * 40, duration: 350, ease: 'Back.easeIn', onComplete: () => c.destroy() }));

        const people = shuffle(CUSTOMERS);
        const moods = shuffle(MOODS);
        this.moods = {};
        const cx = GAME_WIDTH / 2;
        this.cards = people.map((c, i) => {
            const mood = moods[i % moods.length];
            this.moods[c.id] = mood;
            const card = new CustomerCard(this, cx + (i - 2.5) * 206, CARD_Y, c, {
                width: 192, mood, isFavorite: c.favorite === this.dish.id, onSelect: () => this.select(c)
            });
            card.y = 820;
            this.tweens.add({ targets: card, y: CARD_Y, delay: (first ? 0 : 300) + 70 * i, duration: 600, ease: 'Back.easeOut' });
            return card;
        });
        if (!first) Sound.whoosh();
        this.select(pick(people), true);
    }

    buildBottomPanel() {
        const g = this.add.graphics();
        drawPanel(g, 40, 524, 860, 150, { radius: 26 });
        const dishImg = this.add.image(126, 599, `dish-${this.dish.id}`).setScale(0.36);
        this.tweens.add({ targets: dishImg, angle: { from: -4, to: 4 }, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        const r = GameState.result;
        this.add.text(210, 556, `Your ${this.dish.name}`, textStyle(28, CSS.tomato, { align: 'left' })).setOrigin(0, 0.5);
        for (let k = 0; k < 3; k++) this.add.image(500 + k * 38, 556, k < r.stars ? 'fx-star' : 'fx-star-empty').setScale(0.55);
        this.add.text(632, 556, `${r.total}/100`, textStyle(26, CSS.brown, { align: 'left' })).setOrigin(0, 0.5);
        this.info = this.add.text(210, 584, '', bodyStyle(18, CSS.brown, { bold: true, wrap: 670 }));
        this.info.setMaxLines(3);

        new UIButton(this, 1090, 556, 'Deliver!', {
            width: 250, height: 80, fontSize: 34, variant: 'secondary', icon: 'hand-platter',
            onClick: () => goToScene(this, SCENES.DELIVERY)
        });
        new UIButton(this, 1090, 646, 'New Customers', {
            width: 250, height: 56, fontSize: 21, variant: 'light', icon: 'shuffle',
            onClick: () => this.dealCustomers(false)
        });
    }

    select(customer) {
        GameState.customerId = customer.id;
        GameState.customerMood = this.moods[customer.id];
        this.cards.forEach((c) => c.setSelected(c.customer === customer));
        const mood = this.moods[customer.id];
        const fav = customer.favorite === this.dish.id
            ? `${customer.name} loves ${this.dish.name}! (bonus)`
            : `${customer.name}'s favourite is ${getDish(customer.favorite).name}.`;
        this.info.setText(`${fav}\nToday: ${mood.text} (${CATEGORY_LABELS[mood.focus]})`);
    }
}
