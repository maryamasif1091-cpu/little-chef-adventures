/**
 * CookingTimer.js
 * ------------------------------------------------------------------
 * HUD clock that shows the total cooking time (m:ss). The little clock
 * hand spins smoothly so the player always feels time passing.
 */
import * as Phaser from 'phaser';
import { COLORS, FONTS, CSS } from '../utils/constants.js';
import { formatTime } from '../utils/helpers.js';

export default class CookingTimer extends Phaser.GameObjects.Container {
    constructor(scene, x, y) {
        super(scene, x, y);
        const w = 150, h = 54;
        const g = scene.add.graphics();
        g.fillStyle(0x000000, 0.18).fillRoundedRect(-w / 2, -h / 2 + 5, w, h, h / 2);
        g.fillStyle(COLORS.cream, 1).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        g.lineStyle(4, COLORS.brown, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);

        // clock face
        const face = scene.add.graphics();
        face.fillStyle(COLORS.white, 1).fillCircle(-w / 2 + 28, 0, 17);
        face.lineStyle(3.5, COLORS.brown, 1).strokeCircle(-w / 2 + 28, 0, 17);
        this.hand = scene.add.rectangle(-w / 2 + 28, 0, 3.5, 13, COLORS.tomato).setOrigin(0.5, 1);
        this.label = scene.add.text(16, 0, '0:00', {
            fontFamily: FONTS.title, fontSize: '26px', fontStyle: 'bold', color: CSS.brown
        }).setOrigin(0.5);
        this.add([g, face, this.hand, this.label]);
        this.setDepth(200);
        scene.add.existing(this);
    }

    /** Update display with the elapsed seconds. */
    update(seconds) {
        this.label.setText(formatTime(seconds));
        this.hand.rotation = (seconds % 60) / 60 * Math.PI * 2;
    }
}
