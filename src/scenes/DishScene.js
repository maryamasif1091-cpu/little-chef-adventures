/**
 * DishScene.js
 * ------------------------------------------------------------------
 * 03 — Dish selection: 6 dishes with difficulty, best score, recipe
 * preview (ingredients, temperature, time) and the chef reacting.
 */
import * as Phaser from 'phaser';
import { SCENES, GAME_WIDTH, CSS } from '../utils/constants.js';
import { goToScene, enterScene, addTitle, bodyStyle, textStyle, drawPanel, floatText } from '../utils/helpers.js';
import { DISHES, INGREDIENT_NAMES } from '../data/dishes.js';
import { loadSave } from '../systems/StorageSystem.js';
import { GameState } from '../systems/GameState.js';
import DishCard from '../components/DishCard.js';
import UIButton from '../components/UIButton.js';
import ChefSprite from '../components/ChefSprite.js';
import { addTopBar } from '../components/TopBar.js';

export default class DishScene extends Phaser.Scene {
    constructor() { super(SCENES.DISH); }

    create() {
        if (!GameState.chef) { this.scene.start(SCENES.CHARACTER); return; }
        enterScene(this);
        GameState.newRound();
        const cx = GAME_WIDTH / 2;
        this.add.image(cx, 360, 'bg-menu');
        addTitle(this, cx, 60, 'What Shall We Cook?', 52);
        this.add.text(cx, 108, `Chef ${GameState.chef.name}, pick a dish to cook`, bodyStyle(20, CSS.brownSoft, { bold: true, align: 'center' })).setOrigin(0.5);
        new UIButton(this, 60, 44, '', { round: true, width: 56, height: 56, variant: 'light', icon: 'arrow-left', onClick: () => goToScene(this, SCENES.CHARACTER) }).setDepth(300);
        addTopBar(this, { home: true });

        const save = loadSave();
        this.cards = DISHES.map((dish, i) => {
            const card = new DishCard(this, cx + (i - 2.5) * 204, 300, dish, { width: 190, best: save.best[dish.id], onSelect: () => this.select(dish) });
            card.y = 760;
            this.tweens.add({ targets: card, y: 300, delay: 80 * i, duration: 650, ease: 'Back.easeOut' });
            return card;
        });

        // Recipe preview panel
        this.panel = this.add.container(460, 588);
        const g = this.add.graphics();
        drawPanel(g, -400, -92, 800, 184, { radius: 26 });
        this.panel.add(g);
        this.pName = this.add.text(-374, -62, '', textStyle(32, CSS.tomato, { align: 'left' })).setOrigin(0, 0.5);
        this.pTag = this.add.text(-374, -30, '', bodyStyle(18, CSS.brown, { bold: true }));
        this.pInfo = this.add.text(-374, -4, '', bodyStyle(17, CSS.brownSoft, { bold: true }));
        this.panel.add([this.pName, this.pTag, this.pInfo]);
        this.icons = this.add.container(0, 0);
        this.panel.add(this.icons);

        // Chef
        this.chef = new ChefSprite(this, 942, 708, { look: GameState.chef.look, scale: 0.62 });

        this.nextBtn = new UIButton(this, 1138, 590, "Let's Cook!", {
            width: 200, height: 80, fontSize: 27, icon: 'chef-hat',
            onClick: () => goToScene(this, SCENES.COOKING)
        });

        this.select(DISHES.find((d) => d.id === GameState.chef.specialty) || DISHES[0], true);
    }

    select(dish, instant = false) {
        GameState.dishId = dish.id;
        this.cards.forEach((c) => c.setSelected(c.dish === dish));

        this.pName.setText(dish.name);
        this.pTag.setText(dish.tagline);
        this.pTag.setPosition(-374 + this.pName.width + 16, -74);
        this.pInfo.setText(`${dish.cook.label} at ${dish.cook.target[0]}–${dish.cook.target[1]} °C  •  Time: ${dish.prepTime}  •  ${dish.ingredients.length} ingredients`);

        // ingredient icons
        this.icons.removeAll(true);
        dish.ingredients.forEach((id, i) => {
            const x = -350 + i * 96, y = 54;
            const img = this.add.image(x, y - 4, `ing-${id}`).setDisplaySize(62, 62);
            const label = this.add.text(x, y + 30, INGREDIENT_NAMES[id], bodyStyle(12, CSS.brown, { bold: true, align: 'center' })).setOrigin(0.5);
            this.icons.add([img, label]);
            if (!instant) {
                img.setScale(0);
                this.tweens.add({ targets: img, displayWidth: 62, displayHeight: 62, delay: i * 45, duration: 380, ease: 'Back.easeOut' });
            }
        });

        if (!instant) {
            this.chef.setExpression('excited', 900).hop();
            if (dish.id === GameState.chef.specialty) floatText(this, 942, 470, 'My specialty!', CSS.tomato, 28);
        }
    }
}
