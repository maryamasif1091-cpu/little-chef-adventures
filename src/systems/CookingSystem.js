/**
 * CookingSystem.js
 * ------------------------------------------------------------------
 * Keeps track of one cooking session: which step the player is on,
 * the raw score fraction of every finished step, and the elapsed time.
 * CookingScene owns one instance and the step mini-games report to it.
 */
import { COOKING_STEPS } from '../utils/constants.js';
import { buildResult } from './ScoringSystem.js';

export class CookingSystem {
    constructor(dish) {
        this.dish = dish;
        this.stepIndex = 0;
        this.fractions = {};   // category → 0..1
        this.meta = {};        // extra details for feedback (doneness, mixProgress...)
        this.elapsed = 0;      // seconds
        this.running = false;
    }

    get step() { return COOKING_STEPS[this.stepIndex]; }
    get isLastStep() { return this.stepIndex >= COOKING_STEPS.length - 1; }

    /** Called every frame by the scene while a step is active. */
    tick(dtSeconds) {
        if (this.running) this.elapsed += dtSeconds;
    }

    /**
     * A mini-game finished.
     * @param {object} scores e.g. { ingredients: 0.9 } or { temperature: 0.7, timing: 1 }
     * @param {object} meta   extra info to keep
     */
    completeStep(scores, meta = {}) {
        Object.assign(this.fractions, scores);
        Object.assign(this.meta, meta);
    }

    /** Points (out of 100) earned so far — used by the live scoreboard. */
    livePoints() {
        return buildResult(this.fractions).total;
    }

    nextStep() {
        this.stepIndex += 1;
    }

    finalResult() {
        return buildResult(this.fractions, { ...this.meta, time: this.elapsed });
    }
}
