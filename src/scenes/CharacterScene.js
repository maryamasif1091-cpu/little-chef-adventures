/**
 * CharacterScene.js
 * ------------------------------------------------------------------
 * 02 — Character selection: 5 ready-made chefs + "Create Your Own".
 * The selected chef is previewed with a description before continuing.
 */
import * as Phaser from 'phaser';
import { SCENES, GAME_WIDTH, CSS, COLORS } from '../utils/constants.js';
import { goToScene, enterScene, addTitle, bodyStyle, textStyle, drawPanel, popIn } from '../utils/helpers.js';
import { CHARACTERS } from '../data/characters.js';
import { getDish } from '../data/dishes.js';
import { getCustomChef } from '../systems/StorageSystem.js';
import { GameState } from '../systems/GameState.js';
import CharacterCard from '../components/CharacterCard.js';
import BaseCard from '../components/BaseCard.js';
import UIButton from '../components/UIButton.js';
import { addTopBar } from '../components/TopBar.js';

export default class CharacterScene extends Phaser.Scene {
    constructor() { super(SCENES.CHARACTER); }

    create() {
        enterScene(this);
        const cx = GAME_WIDTH / 2;
        this.add.image(cx, 360, 'bg-menu');
        addTitle(this, cx, 62, 'Choose Your Chef', 54);
        this.add.text(cx, 112, 'Pick the chef you like. Every chef can cook every dish!', bodyStyle(20, CSS.brownSoft, { bold: true, align: 'center' })).setOrigin(0.5);

        new UIButton(this, 60, 44, '', { round: true, width: 56, height: 56, variant: 'light', icon: 'arrow-left', onClick: () => goToScene(this, SCENES.SPLASH) }).setDepth(300);
        addTopBar(this);

        this.cards = [];
        const custom = getCustomChef();
        const all = [...CHARACTERS];
        if (custom) all.push({ id: 'custom', name: custom.name, title: 'Your Own Chef', personality: 'One of a kind', description: 'The chef you made. Ready to cook!', specialty: null, look: custom.look, isCustom: true });

        const count = 6;
        const spacing = 204;
        CHARACTERS.forEach((chef, i) => this.addCard(new CharacterCard(this, cx + (i - (count - 1) / 2) * spacing, 318, chef, { width: 188, onSelect: () => this.select(chef) }), chef, i));

        const customX = cx + (5 - (count - 1) / 2) * spacing;
        if (custom) {
            const chef = all[5];
            const card = new CharacterCard(this, customX, 318, chef, { width: 188, onSelect: () => this.select(chef) });
            const edit = new UIButton(this, 62, -122, '', { round: true, width: 46, height: 46, variant: 'yellow', icon: 'user-pen', onClick: () => goToScene(this, SCENES.CUSTOM) });
            card.add(edit);
            this.addCard(card, chef, 5);
        } else {
            this.addCreateCard(customX);
        }

        // Details panel
        const panel = this.add.container(cx - 150, 590);
        const g = this.add.graphics();
        drawPanel(g, -440, -78, 880, 156, { radius: 26 });
        panel.add(g);
        this.detailName = this.add.text(-410, -50, '', textStyle(34, CSS.tomato, { align: 'left' })).setOrigin(0, 0.5);
        this.detailInfo = this.add.text(-410, -10, '', bodyStyle(18, CSS.brownSoft, { bold: true }));
        this.detailDesc = this.add.text(-410, -14, '', bodyStyle(18, CSS.brown, { wrap: 830 }));
        panel.add([this.detailName, this.detailInfo, this.detailDesc]);
        this.detailPanel = panel;

        this.nextBtn = new UIButton(this, GAME_WIDTH - 170, 590, 'Next', {
            width: 230, height: 80, fontSize: 34, icon: 'arrow-right',
            onClick: () => goToScene(this, SCENES.DISH)
        });

        // Preselect (previous choice or Emma)
        const prev = GameState.chef ? all.find((c) => c.id === GameState.chef.id) : null;
        this.select(prev || CHARACTERS[0], true);
    }

    addCard(card, chef, i) {
        this.cards.push({ card, chef });
        card.y = card.baseY + 400;
        this.tweens.add({ targets: card, y: card.baseY, delay: 80 * i, duration: 600, ease: 'Back.easeOut' });
    }

    addCreateCard(x) {
        const card = new BaseCard(this, x, 318, 188, 300, { accent: COLORS.teal, onSelect: () => goToScene(this, SCENES.CUSTOM) });
        const plus = this.add.graphics();
        plus.lineStyle(5, COLORS.teal, 1).strokeCircle(0, -40, 56);
        card.add(plus);
        const icon = this.add.image(0, -40, 'icon-plus').setTint(COLORS.teal).setScale(0.8);
        card.add(icon);
        this.tweens.add({ targets: icon, scale: 0.9, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        card.add(this.add.text(0, 60, 'Create\nYour Own', textStyle(26, CSS.tealDark)).setOrigin(0.5));
        card.add(this.add.text(0, 116, 'Make a chef!', bodyStyle(15, CSS.brownSoft, { bold: true, align: 'center' })).setOrigin(0.5));
        card.y = 718;
        this.tweens.add({ targets: card, y: 318, delay: 400, duration: 600, ease: 'Back.easeOut' });
    }

    select(chef, instant = false) {
        this.cards.forEach(({ card, chef: c }) => card.setSelected(c.id === chef.id));
        GameState.chef = { id: chef.id, name: chef.name, title: chef.title, look: chef.look, isCustom: !!chef.isCustom };

        const spec = chef.specialty ? `  •  Specialty: ${getDish(chef.specialty).name}` : '';
        this.detailName.setText(chef.name);
        this.detailInfo.setText(`${chef.title}  •  ${chef.personality}${spec}`);
        this.detailInfo.setPosition(-410 + this.detailName.width + 20, -60);
        this.detailDesc.setText(chef.description);
        if (!instant) popIn(this, this.detailName, 0);
    }
}
