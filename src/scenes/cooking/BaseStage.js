/**
 * BaseStage.js
 * ------------------------------------------------------------------
 * Parent class for the five cooking mini-games.
 * Every stage:
 *   - draws itself inside this.root (a container) so it can be removed in one go
 *   - gets update(dt) calls from CookingScene every frame
 *   - calls this.complete(scores, meta, mainFraction) exactly once when done
 */
import { CSS, FONTS } from '../../utils/constants.js';

export const WX = 760; // horizontal centre of the work area (chef stands on the left)

export default class BaseStage {
    /** Text for the instruction popup — overridden by each stage. */
    static intro() { return { title: '', text: '', image: null }; }

    constructor(scene, dish, onComplete) {
        this.scene = scene;
        this.dish = dish;
        this.onComplete = onComplete;
        this.finished = false;
        this.root = scene.add.container(0, 0).setDepth(10);
        this.root.setAlpha(0);
        scene.tweens.add({ targets: this.root, alpha: 1, duration: 350 });
    }

    start() {}
    update() {}

    /** Instruction pill at the top of the work area. */
    hint(text) {
        if (!this.hintText) {
            this.hintText = this.scene.add.text(WX, 148, '', {
                fontFamily: FONTS.body, fontSize: '21px', fontStyle: 'bold', color: CSS.brown,
                backgroundColor: 'rgba(255,246,233,0.92)', padding: { x: 18, y: 8 }
            }).setOrigin(0.5);
            this.root.add(this.hintText);
        }
        this.hintText.setText(text);
        this.scene.tweens.add({ targets: this.hintText, scale: { from: 0.9, to: 1 }, duration: 250, ease: 'Back.easeOut' });
    }

    complete(scores, meta, mainFraction) {
        if (this.finished) return;
        this.finished = true;
        this.onComplete(scores, meta, mainFraction);
    }

    destroy() {
        this.scene.tweens.add({
            targets: this.root, alpha: 0, duration: 300,
            onComplete: () => this.root.destroy()
        });
    }
}
